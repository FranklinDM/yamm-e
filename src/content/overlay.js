"use strict";
Components.utils.import("resource://gre/modules/Services.jsm");

var mailmerge = {
	
	menu: function(event) {
		
		event.stopPropagation();
		
		var params = { accept: false }
		window.openDialog("chrome://mailmerge/content/dialog.xul", "_blank", "chrome,dialog,modal,centerscreen", params);
		if(params.accept) {
			
			if(window.Enigmail) {
				
				var identity = getCurrentIdentity();
				var autoencryptdrafts = identity.getBoolAttribute("autoEncryptDrafts");
				
				identity.setBoolAttribute("autoEncryptDrafts", false);
				SaveAsTemplate();
				identity.setBoolAttribute("autoEncryptDrafts", autoencryptdrafts);
				
			}
			else {
				
				SaveAsTemplate();
				
			}
			
			if(!gMsgCompose.compFields.to) {
				
				var string = document.getElementById("bundle_composeMsgs").getString("12511");
				Services.prompt.alert(window, "Mail Merge: Error", string);
				return;
				
			}
			
			mailmerge.editor = gMsgCompose.editor.outputToString("text/html", 4);
			window.setTimeout(function() { mailmerge.compose(); }, 1000);
			
		}
		
	},
	
	toolbar: function(event) {
		
		event.stopPropagation();
		
		var params = { accept: false }
		window.openDialog("chrome://mailmerge/content/dialog.xul", "_blank", "chrome,dialog,modal,centerscreen", params);
		if(params.accept) {
			
			if(window.Enigmail) {
				
				var identity = getCurrentIdentity();
				var autoencryptdrafts = identity.getBoolAttribute("autoEncryptDrafts");
				
				identity.setBoolAttribute("autoEncryptDrafts", false);
				SaveAsTemplate();
				identity.setBoolAttribute("autoEncryptDrafts", autoencryptdrafts);
				
			}
			else {
				
				SaveAsTemplate();
				
			}
			
			if(!gMsgCompose.compFields.to) {
				
				var string = document.getElementById("bundle_composeMsgs").getString("12511");
				Services.prompt.alert(window, "Mail Merge: Error", string);
				return;
				
			}
			
			mailmerge.editor = gMsgCompose.editor.outputToString("text/html", 4);
			window.setTimeout(function() { mailmerge.compose(); }, 1000);
			
		}
		
	},
	
	compose: function() {
		
		/* Thunderbird */
		if(Services.appinfo.ID == "{3550f703-e582-4d05-9a08-453d09bdfdc6}") {
			if(gSendOperationInProgress || gSaveOperationInProgress) { window.setTimeout(function() { mailmerge.compose(); }, 1000); return; }
		}
		
		/* SeaMonkey */
		if(Services.appinfo.ID == "{92650c4d-4b8e-4d2a-b7eb-24ecf4f6b63a}") {
			if(gSendOrSaveOperationInProgress) { window.setTimeout(function() { mailmerge.compose(); }, 1000); return; }
		}
		
		window.openDialog("chrome://mailmerge/content/compose.xul", "_blank", "chrome,dialog,modal,centerscreen", null);
		window.close();
		
	}
	
}
