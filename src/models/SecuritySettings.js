@@ .. @@
   requireAdminMFA: {
     type: Boolean,
     default: true
   },
+  passwordHistoryLimit: {
+    type: Number,
+    min: 1,
+    max: 10,
+    default: 5
+  },
   passwordExpiryDays: {
     type: Number,
     min: 1,