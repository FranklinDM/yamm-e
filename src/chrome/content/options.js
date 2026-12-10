var mailmergeOptions = {

	init: function() {
		
		document.getElementById("mailmerge-format").appendItem("text/html", "text/html");
		document.getElementById("mailmerge-format").appendItem("text/plain", "text/plain");
		document.getElementById("mailmerge-format").selectedIndex = 0;
		
		document.getElementById("mailmerge-characterset").appendItem("UTF-8", "UTF-8");
		document.getElementById("mailmerge-characterset").appendItem("Windows-1252", "Windows-1252");
		document.getElementById("mailmerge-characterset").selectedIndex = 0;
		
		document.getElementById("mailmerge-fielddelimiter").appendItem(",", ",");
		document.getElementById("mailmerge-fielddelimiter").appendItem(";", ";");
		document.getElementById("mailmerge-fielddelimiter").appendItem(":", ":");
		document.getElementById("mailmerge-fielddelimiter").selectedIndex = 0;
		
		document.getElementById("mailmerge-textdelimiter").appendItem("\"", "\"");
		document.getElementById("mailmerge-textdelimiter").appendItem("\'", "\'");
		document.getElementById("mailmerge-textdelimiter").selectedIndex = 0;
		
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		document.getElementById("mailmerge-format").value = prefs.getCharPref("format");
		
		document.getElementById("mailmerge-characterset").value = prefs.getCharPref("characterset");
		document.getElementById("mailmerge-fielddelimiter").value = prefs.getCharPref("fielddelimiter");
		document.getElementById("mailmerge-textdelimiter").value = prefs.getCharPref("textdelimiter");
		
		document.getElementById("mailmerge-enable").checked = prefs.getBoolPref("enable");
		document.getElementById("mailmerge-debug").checked = prefs.getBoolPref("debug");
		
	},
	
	accept: function() {
		
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		prefs.setCharPref("format", document.getElementById("mailmerge-format").value);
		
		prefs.setCharPref("characterset", document.getElementById("mailmerge-characterset").value);
		prefs.setCharPref("fielddelimiter", document.getElementById("mailmerge-fielddelimiter").value);
		prefs.setCharPref("textdelimiter", document.getElementById("mailmerge-textdelimiter").value);
		
		prefs.setBoolPref("enable", document.getElementById("mailmerge-enable").checked);
		prefs.setBoolPref("debug", document.getElementById("mailmerge-debug").checked);
		
	}
}
