var mailmergeDialog = {
	
	init: function() {
		
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		
		document.getElementById("mailmerge-source").appendItem("Address Book", "AddressBook");
		document.getElementById("mailmerge-source").appendItem("CSV", "CSV");
		document.getElementById("mailmerge-source").selectedIndex = 0;
		
		document.getElementById("mailmerge-delivermode").appendItem("Save As Draft", "SaveAsDraft");
		document.getElementById("mailmerge-delivermode").appendItem("Send Later", "Later");
		document.getElementById("mailmerge-delivermode").appendItem("Send Now", "Now");
		document.getElementById("mailmerge-delivermode").selectedIndex = 0;
		
		document.getElementById("mailmerge-format").appendItem("Both", "Both");
		document.getElementById("mailmerge-format").appendItem("HTML", "HTML");
		document.getElementById("mailmerge-format").appendItem("Plain Text", "PlainText");
		document.getElementById("mailmerge-format").selectedIndex = 0;
		
		document.getElementById("mailmerge-characterset").appendItem("UTF-8", "UTF-8");
		document.getElementById("mailmerge-characterset").appendItem("Windows-1252", "Windows-1252");
		document.getElementById("mailmerge-characterset").selectedIndex = 0;
		
		document.getElementById("mailmerge-fielddelimiter").appendItem(",", ",", "(comma)");
		document.getElementById("mailmerge-fielddelimiter").appendItem(";", ";", "(semicolon)");
		document.getElementById("mailmerge-fielddelimiter").appendItem(":", ":", "(colon)");
		document.getElementById("mailmerge-fielddelimiter").appendItem("Tab", "\t", "(tab)");
		document.getElementById("mailmerge-fielddelimiter").selectedIndex = 0;
		
		document.getElementById("mailmerge-textdelimiter").appendItem("\"", "\"", "(double quote)");
		document.getElementById("mailmerge-textdelimiter").appendItem("\'", "\'", "(single quote)");
		document.getElementById("mailmerge-textdelimiter").appendItem("", "", "(none)");
		document.getElementById("mailmerge-textdelimiter").selectedIndex = 0;
		
		document.getElementById("mailmerge-source").value = prefs.getCharPref("source");
		document.getElementById("mailmerge-delivermode").value = prefs.getCharPref("delivermode");
		document.getElementById("mailmerge-format").value = prefs.getCharPref("format");
		document.getElementById("mailmerge-attachments").value = prefs.getCharPref("attachments");
		document.getElementById("mailmerge-filename").value = prefs.getCharPref("filename");
		document.getElementById("mailmerge-characterset").value = prefs.getCharPref("characterset");
		document.getElementById("mailmerge-fielddelimiter").value = prefs.getCharPref("fielddelimiter");
		document.getElementById("mailmerge-textdelimiter").value = prefs.getCharPref("textdelimiter");
		document.getElementById("mailmerge-start").value = prefs.getCharPref("start");
		document.getElementById("mailmerge-stop").value = prefs.getCharPref("stop");
		document.getElementById("mailmerge-pause").value = prefs.getCharPref("pause");
		document.getElementById("mailmerge-debug").checked = prefs.getBoolPref("debug");
		
		mailmergeDialog.source();
		
	},
	
	accept: function() {
		
		var prefs = Components.classes["@mozilla.org/preferences-service;1"].getService(Components.interfaces.nsIPrefService).getBranch("extensions.mailmerge.");
		
		prefs.setCharPref("source", document.getElementById("mailmerge-source").value);
		prefs.setCharPref("delivermode", document.getElementById("mailmerge-delivermode").value);
		prefs.setCharPref("format", document.getElementById("mailmerge-format").value);
		prefs.setCharPref("attachments", document.getElementById("mailmerge-attachments").value);
		prefs.setCharPref("filename", document.getElementById("mailmerge-filename").value);
		prefs.setCharPref("characterset", document.getElementById("mailmerge-characterset").value);
		prefs.setCharPref("fielddelimiter", document.getElementById("mailmerge-fielddelimiter").value);
		prefs.setCharPref("textdelimiter", document.getElementById("mailmerge-textdelimiter").value);
		prefs.setCharPref("start", document.getElementById("mailmerge-start").value);
		prefs.setCharPref("stop", document.getElementById("mailmerge-stop").value);
		prefs.setCharPref("pause", document.getElementById("mailmerge-pause").value);
		prefs.setBoolPref("debug", document.getElementById("mailmerge-debug").checked);
		
		window.arguments[0].accept = true;
		
	},
	
	help: function() {
		
		window.openDialog("chrome://mailmerge/content/about.xul", "_blank", "chrome,dialog,modal,centerscreen", null);
		
	},
	
	browse: function() {
		
		var filePicker = Components.classes["@mozilla.org/filepicker;1"].createInstance(Components.interfaces.nsIFilePicker);
		filePicker.init(window, "Mail Merge", Components.interfaces.nsIFilePicker.modeOpen);
		filePicker.appendFilter("CSV", "*.csv");
		filePicker.appendFilter("*", "*.*");
		
		if(filePicker.show() == Components.interfaces.nsIFilePicker.returnOK) {
			document.getElementById("mailmerge-filename").value = filePicker.file.path;
		}
		
	},
	
	source: function() {
		
		document.getElementById("mailmerge-file").hidden = !(document.getElementById("mailmerge-source").value == "CSV");
		window.sizeToContent();
		
	}
	
}
