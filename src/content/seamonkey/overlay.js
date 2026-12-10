var mailmergeOverlay = {
	
	mailmerge: function() {
		
		/* dialog start */
		var params = { accept: false }
		window.openDialog("chrome://mailmerge/content/dialog.xul", "_blank", "chrome,dialog,modal,centerscreen", params);
		if(params.accept) {
			
			SaveAsTemplate();
			mailmergeOverlay.compose();
			
		}
		/* dialog end */
		
	},
	
	compose: function() {
		
		if(gSendOrSaveOperationInProgress) { window.setTimeout(function() { mailmergeOverlay.compose(); }, 1000); return; }
		
		window.openDialog("chrome://mailmerge/content/compose.xul", "_blank", "chrome,dialog,modal,centerscreen", null);
		window.close();
		
	}
	
}
