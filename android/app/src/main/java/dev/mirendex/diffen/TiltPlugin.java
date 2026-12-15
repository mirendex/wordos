package dev.mirendex.diffen;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.SystemClock;
import android.view.Display;
import android.view.Surface;
import android.view.WindowManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Which way the screen leans, for the New Year snow (src/ui/tilt.ts). The web view's own motion
 * events don't reach the page on every phone, so the lean is read here from the gravity sensor,
 * or from the accelerometer where there is none, turned to the screen as it is shown (upright,
 * sideways or upside down, on a phone or a tablet) and sent to the page as "lean": the left-right
 * angle in degrees, to the right positive. It runs only between start and stop, and not while the
 * app is off the screen.
 */
@CapacitorPlugin(name = "Tilt")
public class TiltPlugin extends Plugin implements SensorEventListener {

    // about 30 readings a second are plenty for snow, and a smaller change than this isn't sent
    private static final long EVERY_MS = 33;
    private static final double MIN_STEP = 0.2;
    // how much of each new accelerometer reading is taken in, to smooth out the hand's shake
    private static final float SMOOTH = 0.2f;

    private SensorManager manager;
    private Sensor sensor;
    private boolean gravity;
    private boolean wanted = false;
    private boolean running = false;
    private final float[] g = new float[3];
    private boolean primed = false;
    private long lastSent = 0;
    private double lastDeg = Double.NaN;

    @Override
    public void load() {
        manager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        if (manager == null) return;
        sensor = manager.getDefaultSensor(Sensor.TYPE_GRAVITY);
        gravity = sensor != null;
        if (sensor == null) sensor = manager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
    }

    @PluginMethod
    public void start(PluginCall call) {
        JSObject res = new JSObject();
        res.put("sensor", sensor != null);
        if (sensor != null) {
            wanted = true;
            listen();
        }
        call.resolve(res);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        wanted = false;
        quiet();
        call.resolve();
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (wanted) listen();
    }

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        quiet();
    }

    @Override
    protected void handleOnDestroy() {
        quiet();
        super.handleOnDestroy();
    }

    private void listen() {
        if (running || manager == null || sensor == null) return;
        primed = false;
        lastDeg = Double.NaN;
        running = manager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_GAME);
    }

    private void quiet() {
        if (running && manager != null) manager.unregisterListener(this);
        running = false;
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        if (e.values == null || e.values.length < 3) return;
        if (gravity || !primed) {
            g[0] = e.values[0];
            g[1] = e.values[1];
            g[2] = e.values[2];
            primed = true;
        } else {
            for (int i = 0; i < 3; i++) g[i] += SMOOTH * (e.values[i] - g[i]);
        }
        long now = SystemClock.uptimeMillis();
        if (now - lastSent < EVERY_MS) return;
        double deg = lean(g[0], g[1], g[2], rotation());
        if (Double.isNaN(deg)) return;
        if (!Double.isNaN(lastDeg) && Math.abs(deg - lastDeg) < MIN_STEP) return;
        lastSent = now;
        lastDeg = deg;
        JSObject data = new JSObject();
        data.put("deg", Math.round(deg * 10) / 10.0);
        notifyListeners("lean", data);
    }

    @Override
    public void onAccuracyChanged(Sensor s, int accuracy) {}

    // the screen's turn from the device's natural way up, as Surface.ROTATION_*
    private int rotation() {
        Display d = null;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            d = getActivity() != null ? getActivity().getDisplay() : null;
        } else {
            WindowManager wm = (WindowManager) getContext().getSystemService(Context.WINDOW_SERVICE);
            if (wm != null) d = wm.getDefaultDisplay();
        }
        return d == null ? Surface.ROTATION_0 : d.getRotation();
    }

    // the left-right lean of the screen as shown, in degrees, to the right positive; NaN when the
    // phone is being shaken too hard to tell which way is down. x and y are the device's own axes
    // (x to the right and y up in its natural way up), so they are first turned with the screen
    static double lean(float x, float y, float z, int rotation) {
        float sx;
        switch (rotation) {
            case Surface.ROTATION_90:
                sx = -y;
                break;
            case Surface.ROTATION_180:
                sx = -x;
                break;
            case Surface.ROTATION_270:
                sx = y;
                break;
            default:
                sx = x;
        }
        double n = Math.sqrt(x * x + y * y + z * z);
        if (n < 4 || n > 16) return Double.NaN;
        double s = Math.max(-1, Math.min(1, -sx / n));
        return Math.toDegrees(Math.asin(s));
    }
}
