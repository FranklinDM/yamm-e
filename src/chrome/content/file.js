var mailmergeFile = {

	init: function() {
		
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
		document.getElementById("mailmerge-characterset").value = prefs.getCharPref("characterset");
		document.getElementById("mailmerge-fielddelimiter").value = prefs.getCharPref("fielddelimiter");
		document.getElementById("mailmerge-textdelimiter").value = prefs.getCharPref("textdelimiter");
		
	},
	
	accept: function() {
		
		if(document.getElementById("mailmerge-filename").value == "") { return; }
		
		/*
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		prefs.setCharPref("characterset", document.getElementById("mailmerge-characterset").value);
		prefs.setCharPref("fielddelimiter", document.getElementById("mailmerge-fielddelimiter").value);
		prefs.setCharPref("textdelimiter", document.getElementById("mailmerge-textdelimiter").value);
		*/
		
		window.arguments[0].filename = document.getElementById("mailmerge-filename").value;
		window.arguments[0].characterset = document.getElementById("mailmerge-characterset").value;
		window.arguments[0].fielddelimiter = document.getElementById("mailmerge-fielddelimiter").value;
		window.arguments[0].textdelimiter = document.getElementById("mailmerge-textdelimiter").value;
		window.arguments[0].start = document.getElementById("mailmerge-start").value;
		window.arguments[0].stop = document.getElementById("mailmerge-stop").value;
		
	},
	
	browse: function() {
		
		var filePicker = Components.classes["@mozilla.org/filepicker;1"].createInstance(Components.interfaces.nsIFilePicker);
		filePicker.init(window, "Mail Merge", Components.interfaces.nsIFilePicker.modeOpen);
		filePicker.appendFilter("CSV", "*.csv");
		filePicker.appendFilter("*", "*.*");
		
		if(filePicker.show() == Components.interfaces.nsIFilePicker.returnOK) {
			document.getElementById("mailmerge-filename").value = filePicker.file.path;
		}
		
	}
}
