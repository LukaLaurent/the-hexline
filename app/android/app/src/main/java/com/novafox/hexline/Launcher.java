package com.novafox.hexline;

import android.content.Intent;
import android.os.Bundle;

import com.google.androidbrowserhelper.trusted.LauncherActivity;

import java.io.File;

public class Launcher extends LauncherActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        File crash = new File(getFilesDir(), App.CRASH_FILE);
        if (crash.exists()) {
            super.onCreate(savedInstanceState);
            startActivity(new Intent(this, CrashActivity.class));
            finish();
            return;
        }
        super.onCreate(savedInstanceState);
    }

    @Override
    protected boolean shouldLaunchImmediately() {
        return !new File(getFilesDir(), App.CRASH_FILE).exists();
    }
}
