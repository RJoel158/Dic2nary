package app.dic2nary.shared;

import android.content.Intent;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onPause() {
        super.onPause();
        // Actualiza el widget de la pantalla de inicio al instante al salir de la app
        Intent intent = new Intent(this, Dic2naryTamagotchiWidget.class);
        intent.setAction("app.dic2nary.shared.ACTION_WIDGET_REFRESH");
        sendBroadcast(intent);
    }
}
