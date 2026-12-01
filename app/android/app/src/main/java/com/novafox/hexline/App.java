package com.novafox.hexline;

import android.app.Application;
import android.os.Build;

import java.io.File;
import java.io.FileOutputStream;
import java.io.PrintWriter;
import java.io.StringWriter;

public class App extends Application {
    static final String CRASH_FILE = "last_crash.txt";

    @Override
    public void onCreate() {
        super.onCreate();
        final Thread.UncaughtExceptionHandler previous = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((thread, error) -> {
            try {
                StringWriter text = new StringWriter();
                PrintWriter out = new PrintWriter(text);
                out.println("The Hexline " + BuildConfigInfo.version(this));
                out.println("Android " + Build.VERSION.RELEASE + " (API " + Build.VERSION.SDK_INT + "), " + Build.MANUFACTURER + " " + Build.MODEL);
                out.println("Thread: " + thread.getName());
                out.println();
                error.printStackTrace(out);
                out.flush();
                try (FileOutputStream file = new FileOutputStream(new File(getFilesDir(), CRASH_FILE))) {
                    file.write(text.toString().getBytes("UTF-8"));
                }
            } catch (Throwable ignored) {
            }
            if (previous != null) previous.uncaughtException(thread, error);
        });
    }
}
