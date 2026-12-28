/**
 * Utils function
 * @param window
 */
(function (window) {
	'use strict';
	
	/**
	 * Query Selector
	 */
	window.qs = function (selector, scope) {
		return (scope || document).querySelector(selector);
	};

	/**
	 * event listner
	 */
	window.$on = function (target, type, callback, useCapture) {
		target.addEventListener(type, callback, !!useCapture);
	};
	/**
	 * find parent
	 */
	window.$parent = function (element, tagName) {
		var node = element && element.parentNode;
		while (node) {
			if (node.tagName && node.tagName.toLowerCase() === tagName.toLowerCase()) {
				return node;
			}
			node = node.parentNode;
		}
		return null;
	};
	/**
	 * JSONP client
	 */
	window.$ajax_get = function(url, callback){
		 	var ref = window.document.getElementsByTagName( 'script' )[ 0 ];
		    var script = window.document.createElement( 'script' );
		    
		    var done = false, timer = null;
	    //create a unique function
		    var date = new Date(),
		    sCallback = "callback_"+ date.getTime() + "_" + Math.floor(Math.random()*1e9);
		    
		    window[sCallback] = function(data){
		    	callback.call(null, data);
		    }
		    
		    
		    script.src = url + (url.indexOf( '?' ) + 1 ? '&' : '?') + 'callback=' + sCallback;

		    // Insert script tag into the DOM (append to <head>)
		    ref.parentNode.insertBefore( script, ref );

		    // After the script is loaded (and executed), remove it
		    timer = setTimeout(function(){ if(!done){ done = true; script.remove(); try{ delete window[sCallback]; }catch(e){} callback.call(null, {error: true}); } }, 15000);
	    script.onerror = function () { if(done){ return; } done = true; clearTimeout(timer); this.remove(); try{ delete window[sCallback]; }catch(e){} callback.call(null, {error: true}); };
		    script.onload = function () {
		    	//remove script
		        this.remove();
		        //remove public function
		        try{ delete window[sCallback]; }catch(e){ window[sCallback] = undefined; }
		    };
	}; 
})(window);