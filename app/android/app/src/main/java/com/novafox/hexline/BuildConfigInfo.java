package com.novafox.hexline;

import android.content.Context;
import android.content.pm.PackageInfo;

final class BuildConfigInfo {
    private BuildConfigInfo() {
    }

    static String version(Context context) {
        try {
            PackageInfo info = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            return info.versionName + " build " + info.getLongVersionCode();
        } catch (Exception e) {
            return "unknown";
        }
    }
}
