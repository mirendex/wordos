package dev.mirendex.diffen;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.content.res.Resources;
import android.os.Build;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The launcher icon for the season. The web part keeps the season's dates (src/lib/season.ts) and
 * says here which icon is due; AppActivity swaps it once the app leaves the screen. The two icons
 * are two entries for the same activity in AndroidManifest.xml, and only one of them is on. The
 * splash follows too where Android lets an app pick it (13 and later): the pick holds for the next
 * launches, and what was picked last is kept here so AppActivity knows which splash it is under.
 */
@CapacitorPlugin(name = "SeasonIcon")
public class SeasonIconPlugin extends Plugin {

    private static final String USUAL = "dev.mirendex.diffen.MainActivity";
    private static final String NEW_YEAR = "dev.mirendex.diffen.NewYearIcon";

    // what the web part asked for last; nothing changes until it has said
    private static volatile Boolean newYearDue = null;

    private static final String PREFS = "season";
    private static final String SPLASH_NEW_YEAR = "splashNewYear";

    // whether the splash on screen now is the New Year one
    static boolean newYearSplash(Context ctx) {
        return Build.VERSION.SDK_INT >= 33 &&
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean(SPLASH_NEW_YEAR, false);
    }

    @PluginMethod
    public void set(PluginCall call) {
        newYearDue = call.getBoolean("newYear", false);
        call.resolve();
    }

    static void apply(Context ctx) {
        Boolean newYear = newYearDue;
        if (newYear == null) return;
        PackageManager pm = ctx.getPackageManager();
        ComponentName usual = new ComponentName(ctx, USUAL);
        ComponentName newYearIcon = new ComponentName(ctx, NEW_YEAR);
        // in season the New Year entry is turned on before the usual one goes off, so there is
        // always an icon to open the app by; out of season both go back to the manifest's own state
        int wantUsual = newYear
            ? PackageManager.COMPONENT_ENABLED_STATE_DISABLED
            : PackageManager.COMPONENT_ENABLED_STATE_DEFAULT;
        int wantNewYear = newYear
            ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            : PackageManager.COMPONENT_ENABLED_STATE_DEFAULT;
        try {
            if (newYear) {
                setState(pm, newYearIcon, wantNewYear);
                setState(pm, usual, wantUsual);
            } else {
                setState(pm, usual, wantUsual);
                setState(pm, newYearIcon, wantNewYear);
            }
        } catch (RuntimeException e) {
            // the icon stays as it is; the app works the same either way
        }
        if (Build.VERSION.SDK_INT >= 33 && ctx instanceof Activity && newYear != newYearSplash(ctx)) {
            try {
                ((Activity) ctx).getSplashScreen()
                    .setSplashScreenTheme(newYear ? R.style.AppTheme_NoActionBarLaunch_NewYear : Resources.ID_NULL);
                ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                    .putBoolean(SPLASH_NEW_YEAR, newYear).apply();
            } catch (RuntimeException e) {
                // the splash stays as it is
            }
        }
    }

    private static void setState(PackageManager pm, ComponentName c, int state) {
        if (pm.getComponentEnabledSetting(c) != state)
            pm.setComponentEnabledSetting(c, state, PackageManager.DONT_KILL_APP);
    }
}
