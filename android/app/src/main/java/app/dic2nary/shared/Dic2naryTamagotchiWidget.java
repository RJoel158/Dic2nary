package app.dic2nary.shared;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class Dic2naryTamagotchiWidget extends AppWidgetProvider {

    private static final String ACTION_REFRESH = "app.dic2nary.shared.ACTION_WIDGET_REFRESH";
    private static final String PREF_WORD_INDEX = "dic2nary_widget_word_idx";
    private static final String SUPABASE_URL = "https://uwajaujgbipyiybnknwt.supabase.co";
    private static final String SUPABASE_KEY = "sb_publishable_KEW6a6-INmH4Pg4WWGSg-g_Y1onoHpC";
    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            refreshWidgetAsync(context, appWidgetManager, appWidgetId, true);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (ACTION_REFRESH.equals(intent.getAction())) {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            ComponentName thisWidget = new ComponentName(context, Dic2naryTamagotchiWidget.class);
            int[] ids = manager.getAppWidgetIds(thisWidget);
            for (int id : ids) {
                refreshWidgetAsync(context, manager, id, true);
            }
        }
    }

    private static void refreshWidgetAsync(
        Context context,
        AppWidgetManager manager,
        int widgetId,
        boolean rotateWord
    ) {
        EXECUTOR.execute(() -> {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_tamagotchi);

            // Al tocar el widget se abre la app Dic2nary
            Intent openIntent = new Intent(context, MainActivity.class);
            openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent openPending = PendingIntent.getActivity(
                context,
                0,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            views.setOnClickPendingIntent(R.id.widget_root, openPending);

            // Botón de refrescar y rotar palabra (↻)
            Intent refreshIntent = new Intent(context, Dic2naryTamagotchiWidget.class);
            refreshIntent.setAction(ACTION_REFRESH);
            PendingIntent refreshPending = PendingIntent.getBroadcast(
                context,
                1,
                refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            views.setOnClickPendingIntent(R.id.widget_refresh_btn, refreshPending);

            try {
                SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
                String spaceId = prefs.getString("dic2nary_space_id", "nuestro-dic2nary");
                if (spaceId == null || spaceId.isEmpty()) {
                    spaceId = "nuestro-dic2nary";
                }

                String endpoint = SUPABASE_URL + "/rest/v1/dic2nary_spaces?id=eq."
                    + URLEncoder.encode(spaceId, "UTF-8") + "&select=state";
                HttpURLConnection conn = (HttpURLConnection) new URL(endpoint).openConnection();
                conn.setRequestMethod("GET");
                conn.setRequestProperty("apikey", SUPABASE_KEY);
                conn.setRequestProperty("Authorization", "Bearer " + SUPABASE_KEY);
                conn.setConnectTimeout(6000);
                conn.setReadTimeout(6000);

                if (conn.getResponseCode() == 200) {
                    BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) sb.append(line);
                    reader.close();

                    JSONArray rows = new JSONArray(sb.toString());
                    if (rows.length() > 0) {
                        JSONObject state = rows.getJSONObject(0).optJSONObject("state");
                        if (state != null) {
                            JSONObject theme = state.optJSONObject("theme");
                            JSONObject mascot = state.optJSONObject("mascot");
                            JSONObject users = state.optJSONObject("users");
                            JSONArray words = state.optJSONArray("words");

                            String notebookTitle = theme != null
                                ? theme.optString("notebookTitle", "Dic2nary")
                                : "Dic2nary";

                            // 1. Mascota elegida dinámicamente por el usuario
                            String petName = "";
                            String spriteId = "";
                            String imageUrl = "";
                            if (mascot != null && mascot.optJSONObject("pet") != null) {
                                JSONObject pet = mascot.optJSONObject("pet");
                                petName = pet.optString("name", "");
                                spriteId = pet.optString("spriteId", "");
                                String style = pet.optString("style", "pixel");
                                imageUrl = "3d".equals(style)
                                    ? pet.optString("model3dUrl", "")
                                    : pet.optString("pixelUrl", "");
                                if (imageUrl.isEmpty()) {
                                    imageUrl = pet.optString("model3dUrl", "");
                                }
                            } else if (theme != null && theme.optJSONObject("characterTheme") != null) {
                                JSONObject ct = theme.optJSONObject("characterTheme");
                                petName = ct.optString("name", "");
                                imageUrl = ct.optString("mascotUrl", ct.optString("imageUrl", ""));
                            }

                            Bitmap petBitmap = null;
                            if (!imageUrl.isEmpty()) {
                                petBitmap = downloadBitmap(imageUrl);
                            }
                            if (petBitmap == null && !spriteId.isEmpty()) {
                                petBitmap = renderPixelMascot(spriteId);
                            }
                            if (petBitmap != null) {
                                views.setImageViewBitmap(R.id.widget_pet_image, petBitmap);
                            }

                            // 2. Último mensaje de la otra persona + tiempo relativo
                            String metaText = petName.isEmpty() ? notebookTitle : petName + " · " + notebookTitle;
                            if (mascot != null && mascot.optJSONObject("lastMessage") != null) {
                                JSONObject msg = mascot.optJSONObject("lastMessage");
                                String fromId = msg.optString("from", "user_a");
                                String text = msg.optString("text", "").trim();
                                String atIso = msg.optString("at", "");
                                String senderName = "Dic2nary";
                                if (users != null && users.optJSONObject(fromId) != null) {
                                    senderName = users.optJSONObject(fromId).optString("name", senderName);
                                }
                                String relTime = formatRelativeTime(atIso);
                                metaText = relTime.isEmpty() ? senderName : senderName + " · " + relTime;

                                if (!text.isEmpty()) {
                                    views.setTextViewText(R.id.widget_message, "“" + text + "”");
                                    views.setTextViewText(
                                        R.id.widget_subtitle,
                                        petName.isEmpty() ? "Último mensaje en vivo" : petName + " · Último mensaje"
                                    );
                                }
                            }
                            views.setTextViewText(R.id.widget_meta, metaText);

                            // 3. Rotación automática de palabras del diccionario
                            if (words != null && words.length() > 0) {
                                int total = words.length();
                                int prevIdx = prefs.getInt(PREF_WORD_INDEX, -1);
                                int nextIdx = rotateWord ? (prevIdx + 1) % total : Math.max(0, prevIdx % total);
                                prefs.edit().putInt(PREF_WORD_INDEX, nextIdx).apply();

                                JSONObject word = words.optJSONObject(nextIdx);
                                if (word != null) {
                                    String term = word.optString("term", "").trim();
                                    String def = word.optString("definition", "").trim();
                                    if (!term.isEmpty()) {
                                        views.setTextViewText(R.id.widget_word_term, "● " + term);
                                    }
                                    if (!def.isEmpty()) {
                                        views.setTextViewText(R.id.widget_word_def, def);
                                    }
                                    views.setTextViewText(R.id.widget_word_index, (nextIdx + 1) + "/" + total);
                                }
                            } else {
                                views.setTextViewText(R.id.widget_word_term, "● " + notebookTitle);
                                views.setTextViewText(R.id.widget_word_def, "Agrega palabras para verlas rotar aquí");
                                views.setTextViewText(R.id.widget_word_index, "");
                            }
                        }
                    }
                }
                conn.disconnect();
            } catch (Exception ignored) {
                // Mantiene los valores por defecto si no hay conexión
            }

            manager.updateAppWidget(widgetId, views);
        });
    }

    private static String formatRelativeTime(String isoString) {
        if (isoString == null || isoString.isEmpty()) return "";
        try {
            String normalized = isoString.replaceAll("\\.\\d+", "");
            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US);
            sdf.setTimeZone(TimeZone.getTimeZone("UTC"));
            Date date = sdf.parse(normalized);
            if (date == null) return "";
            long diffMin = Math.max(0, (System.currentTimeMillis() - date.getTime()) / 60000L);
            if (diffMin < 1) return "ahora";
            if (diffMin < 60) return "hace " + diffMin + " min";
            long diffHours = diffMin / 60;
            if (diffHours < 24) return "hace " + diffHours + " h";
            long diffDays = diffHours / 24;
            return diffDays == 1 ? "ayer" : "hace " + diffDays + " d";
        } catch (Exception e) {
            return "";
        }
    }

    private static Bitmap downloadBitmap(String urlStr) {
        try {
            HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("User-Agent", "Dic2naryAndroid/1.0");
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(5000);
            conn.connect();
            if (conn.getResponseCode() == 200) {
                InputStream is = conn.getInputStream();
                Bitmap bmp = BitmapFactory.decodeStream(is);
                is.close();
                return bmp;
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    /**
     * Dibuja un sprite pixel-art nítido (16x16 escalado sin blur) para mascotas Sanrio / Snoopy / Kirby
     * que usan spriteId nativo sin URL externa.
     */
    private static Bitmap renderPixelMascot(String spriteId) {
        Bitmap raw = Bitmap.createBitmap(16, 16, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(raw);
        Paint p = new Paint();
        p.setAntiAlias(false);

        switch (spriteId.toLowerCase(Locale.US)) {
            case "cinnamoroll":
                fillRect(c, p, 1, 6, 4, 3, "#FFFFFF");
                fillRect(c, p, 11, 6, 4, 3, "#FFFFFF");
                fillRect(c, p, 4, 4, 8, 6, "#FFFFFF");
                fillRect(c, p, 5, 10, 6, 4, "#FFFFFF");
                fillRect(c, p, 6, 7, 1, 1, "#3B82F6");
                fillRect(c, p, 9, 7, 1, 1, "#3B82F6");
                fillRect(c, p, 5, 8, 1, 1, "#FDA4AF");
                fillRect(c, p, 10, 8, 1, 1, "#FDA4AF");
                fillRect(c, p, 7, 8, 2, 1, "#94A3B8");
                break;
            case "kuromi":
                fillRect(c, p, 3, 2, 3, 4, "#1E1B2E");
                fillRect(c, p, 10, 2, 3, 4, "#1E1B2E");
                fillRect(c, p, 3, 1, 1, 1, "#F472B6");
                fillRect(c, p, 12, 1, 1, 1, "#F472B6");
                fillRect(c, p, 4, 5, 8, 5, "#1E1B2E");
                fillRect(c, p, 5, 6, 6, 4, "#FFFFFF");
                fillRect(c, p, 7, 5, 2, 1, "#F472B6");
                fillRect(c, p, 6, 8, 1, 1, "#1E1B2E");
                fillRect(c, p, 9, 8, 1, 1, "#1E1B2E");
                fillRect(c, p, 5, 10, 6, 4, "#1E1B2E");
                fillRect(c, p, 6, 10, 4, 1, "#C084FC");
                break;
            case "mymelody":
                fillRect(c, p, 4, 1, 2, 5, "#F472B6");
                fillRect(c, p, 10, 2, 2, 4, "#F472B6");
                fillRect(c, p, 4, 5, 8, 5, "#F472B6");
                fillRect(c, p, 5, 6, 6, 4, "#FFFFFF");
                fillRect(c, p, 6, 8, 1, 1, "#1F1916");
                fillRect(c, p, 9, 8, 1, 1, "#1F1916");
                fillRect(c, p, 7, 8, 2, 1, "#FACC15");
                fillRect(c, p, 5, 10, 6, 4, "#F472B6");
                break;
            case "kirby":
                fillRect(c, p, 4, 3, 8, 9, "#F9A8D4");
                fillRect(c, p, 3, 5, 10, 5, "#F9A8D4");
                fillRect(c, p, 2, 7, 2, 2, "#F472B6");
                fillRect(c, p, 12, 7, 2, 2, "#F472B6");
                fillRect(c, p, 6, 5, 1, 2, "#1E293B");
                fillRect(c, p, 9, 5, 1, 2, "#1E293B");
                fillRect(c, p, 5, 7, 1, 1, "#FB7185");
                fillRect(c, p, 10, 7, 1, 1, "#FB7185");
                fillRect(c, p, 4, 12, 3, 2, "#E11D48");
                fillRect(c, p, 9, 12, 3, 2, "#E11D48");
                break;
            case "hellokitty":
                fillRect(c, p, 4, 3, 2, 2, "#FFFFFF");
                fillRect(c, p, 10, 3, 2, 2, "#FFFFFF");
                fillRect(c, p, 3, 5, 10, 5, "#FFFFFF");
                fillRect(c, p, 9, 4, 3, 2, "#EF4444");
                fillRect(c, p, 5, 7, 1, 1, "#1F1916");
                fillRect(c, p, 10, 7, 1, 1, "#1F1916");
                fillRect(c, p, 7, 8, 2, 1, "#FACC15");
                fillRect(c, p, 5, 10, 6, 4, "#EF4444");
                break;
            default: // snoopy
                fillRect(c, p, 4, 2, 6, 5, "#FFFFFF");
                fillRect(c, p, 10, 4, 3, 2, "#FFFFFF");
                fillRect(c, p, 12, 4, 1, 1, "#1F1916");
                fillRect(c, p, 7, 4, 1, 1, "#1F1916");
                fillRect(c, p, 4, 4, 2, 4, "#1F1916");
                fillRect(c, p, 5, 7, 4, 5, "#FFFFFF");
                fillRect(c, p, 5, 7, 4, 1, "#D94826");
                fillRect(c, p, 4, 9, 2, 2, "#1F1916");
                fillRect(c, p, 5, 12, 2, 2, "#FFFFFF");
                fillRect(c, p, 8, 12, 2, 2, "#FFFFFF");
                fillRect(c, p, 4, 13, 3, 1, "#1F1916");
                fillRect(c, p, 8, 13, 3, 1, "#1F1916");
                break;
        }

        return Bitmap.createScaledBitmap(raw, 160, 160, false);
    }

    private static void fillRect(Canvas c, Paint p, int x, int y, int w, int h, String hex) {
        p.setColor(Color.parseColor(hex));
        c.drawRect(x, y, x + w, y + h, p);
    }
}
