"use strict";
Components.utils.import("resource://gre/modules/Services.jsm");

var mailmerge = {
  init: function () {
    var prefs = Services.prefs.getBranch("extensions.mailmerge.");

    document.getElementById("mailmerge-options-recipientsreminder").checked =
      prefs.getBoolPref("recipientsreminder");
    document.getElementById("mailmerge-options-variablesreminder").checked =
      prefs.getBoolPref("variablesreminder");
    document.getElementById("mailmerge-options-uselegacysyntax").checked =
      prefs.getBoolPref("useLegacySyntax");
  },

  accept: function () {
    var prefs = Services.prefs.getBranch("extensions.mailmerge.");

    prefs.setBoolPref(
      "recipientsreminder",
      document.getElementById("mailmerge-options-recipientsreminder").checked,
    );
    prefs.setBoolPref(
      "variablesreminder",
      document.getElementById("mailmerge-options-variablesreminder").checked,
    );
    prefs.setBoolPref(
      "useLegacySyntax",
      document.getElementById("mailmerge-options-uselegacysyntax").checked,
    );
  },
};
