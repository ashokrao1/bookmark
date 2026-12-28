(function (window) {
	'use strict';
	
	function Model(){
		this.query = null;
		this.data = [];//data set can be sorted
		this.raw = [];
		this.read = {};
		this.bookmark = {};
		
		this._syncFromStorage();
	};
	Model.prototype.setQuery = function(q){
		this.query = q;
		return this;
	};
	Model.prototype.addRaw = function(data){
		this.raw.push(data);
		this._setData();
		return this;
	};
	Model.prototype._setData = function(){
		var iLength = this.raw.length;
		this.data = [];
		for(var i=0; i < iLength; i++){
			if(Array.isArray(this.raw[i].data)){ this.data = this.data.concat(this.raw[i].data); }
		}
	};
	Model.prototype.getData = function(){
		return this.data;
	};
	Model.prototype.clearData = function(){
		this.query = null;
		this.data = [];//data set can be sorted
		this.raw = [];
	};
	Model.prototype.syncToStorage = function(){
		try {
			 localStorage.setItem("bookmark", JSON.stringify(this.bookmark));
		} catch(e) { /* storage unavailable/full: keep in-memory bookmarks */ }
	};
	Model.prototype._syncFromStorage = function(){
		try {
			var sBookmark = localStorage.getItem("bookmark");
			if(sBookmark){
				var parsed = JSON.parse(sBookmark);
				this.bookmark = (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
				for (var k in this.bookmark) {
					if (!this.bookmark[k] || typeof this.bookmark[k] !== 'object') { delete this.bookmark[k]; }
				}
			}
		} catch(e){ this.bookmark = {}; }
	};
	// Export to window
	window.app = window.app || {};
	window.app.Model = Model;
	
})(window);