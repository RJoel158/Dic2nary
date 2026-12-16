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
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class Dic2naryTamagotchiWidget extends AppWidgetProvider {

    private static final String ACTION_REFRESH = "app.dic2nary.shared.ACTION_WIDGET_REFRESH";
    private static final String SUPABASE_URL = "https://uwajaujgbipyiybnknwt.supabase.co";
    private static final String SUPABASE_KEY = "sb_publishable_KEW6a6-INmH4Pg4WWGSg-g_Y1onoHpC";
    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            refreshWidgetAsync(context, appWidgetManager, appWidgetId);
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
                refreshWidgetAsync(context, manager, id);
            }
        }
    }

    private static void refreshWidgetAsync(Context context, AppWidgetManager manager, int widgetId) {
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

            // Botón de refrescar rápido (↻)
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

                            String title = theme != null ? theme.optString("notebookTitle", "Dic2nary") : "Dic2nary";
                            int happiness = mascot != null ? mascot.optInt("happiness", 85) : 85;
                            int energy = mascot != null ? mascot.optInt("energy", 80) : 80;

                            String petName = "";
                            String imageUrl = null;
                            if (mascot != null && mascot.optJSONObject("pet") != null) {
                                JSONObject pet = mascot.optJSONObject("pet");
                                petName = pet.optString("name", "");
                                String style = pet.optString("style", "pixel");
                                imageUrl = "3d".equals(style)
                                    ? pet.optString("model3dUrl", "")
                                    : pet.optString("pixelUrl", "");
                            } else if (theme != null && theme.optJSONObject("characterTheme") != null) {
                                JSONObject ct = theme.optJSONObject("characterTheme");
                                petName = ct.optString("name", "");
                                imageUrl = ct.optString("mascotUrl", ct.optString("imageUrl", ""));
                            }

                            String header = petName.isEmpty() ? title : petName + " · " + title;
                            views.setTextViewText(R.id.widget_title, header);
                            views.setTextViewText(R.id.widget_stats, "💖 " + happiness + "%  ·  ⚡ " + energy + "%");

                            if (mascot != null && mascot.optJSONObject("lastMessage") != null) {
                                JSONObject msg = mascot.optJSONObject("lastMessage");
                                String fromId = msg.optString("from", "user_a");
                                String text = msg.optString("text", "");
                                String senderName = "Dic2nary";
                                if (users != null && users.optJSONObject(fromId) != null) {
                                    senderName = users.optJSONObject(fromId).optString("name", senderName);
                                }
                                if (!text.isEmpty()) {
                                    views.setTextViewText(R.id.widget_message, senderName + ": “" + text + "”");
                                }
                            }

                            if (imageUrl != null && !imageUrl.isEmpty()) {
                                Bitmap bmp = downloadBitmap(imageUrl);
                                if (bmp != null) {
                                    views.setImageViewBitmap(R.id.widget_pet_image, bmp);
                                }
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

    private static Bitmap downloadBitmap(String urlStr) {
        try {
            HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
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
}
