(function () {
	'use strict';

	/**
	 * Enums for App
	 */
	var enums = {
			fbSearch : "https://graph.facebook.com/search?type=page&fields=id,name,picture,website&access_token=YOUR_FACEBOOK_ACCESS_TOKEN&q=",
			fbRead: "https://graph.facebook.com/{{id}}?fields=about,website&access_token=YOUR_FACEBOOK_ACCESS_TOKEN",
			fav: "&#9733;",
			unfav: "&#9734;" //use css color gold
	};

	function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
	function safeUrl(v){try{var u=new URL(String(v||''));return (u.protocol==='https:'||u.protocol==='http:')?esc(u.href):'#';}catch(e){return '#';}}
	// Single-pass fill: values containing $ patterns or {{placeholders}} cannot corrupt the template.
	function fill(template, values){
		return template.replace(/\{\{(\w+)\}\}/g, function(m, key){
			return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : m;
		});
	}
	var App = {
			/**
			 * App Initialization
			 */
			init: function(){
				this.initModel();
				this.cacheElements();
				this.bindEvents();
				this._renderBookmarks();
			},
			initModel: function(){
				//Application Storage Model
				this.oModel = new window.app.Model();

			},
			cacheElements: function(){
				this.$app = qs("#app");
				this.$search = qs("#search", this.$app);
				this.$list = qs("#searchlist", this.$app);
				this.$bookmark = qs("#bookmark", this.$app);

				//placeholder for more details ID
				this.$elem = null;
				this.$star = null;
				this.$unfav = null;
			},
			/**
			 * Templates for List Items and other elements
			 */
			getListTemplate: function(){
				var template = '<li data-id="{{id}}" data-name="{{name}}" data-icon="{{url}}" data-website="{{website}}" data-class="search-item">'
					+		'<img src="{{url}}" alt="{{name}}">'
					+		'<a class="search-item-link" href="#">{{name}}</a>'
					+       '<span class="item-bookmark" title="click to bookmark">{{bookmark}}</span>'
					+       '<div class="more"></div>'  
					+		'</li>';

				return template;
			},
			getDetailsTemplate: function(){
				var template = '<p>{{about}}</p>'
					+ '<a class="list_link" target="_blank" rel="noopener noreferrer" href="{{website}}">{{website}}</a>';

				return template;
			},
			getBookmarkTemplate: function(){
				var template = '<li class="tiles" data-id="{{id}}">'
					+ '<img src="{{icon}}" alt="{{name}}"/>'
					+ '<span class="unbookmark" title="click to unfavourite">&#9733;</span>'
					+ '<p><a class="bookmark_link" target="_blank" rel="noopener noreferrer" href="{{website}}">{{name}}</a></p>'
					+ '</li>';

				return template;
			},
			/**
			 * Rendering functions
			 */
			_renderList: function(){
				var data = this.oModel.getData(),
				iLength = data.length,
				list = [],
				sHtml = "";

				for(var i=0; i<iLength; i++){
					var id = esc(data[i].id),
					name = esc(data[i].name),
					website = safeUrl(data[i].website),
					icon = safeUrl(data[i].picture && data[i].picture.data && data[i].picture.data.url),
					template = this.getListTemplate(),
					fav = (!this.oModel.bookmark[id]) ? enums.unfav : enums.fav;

					template = fill(template, {id: id, url: icon, name: name, website: website, bookmark: fav});
					list.push(template);					
				}
				sHtml = list.join("");

				this.$list.innerHTML = sHtml || '<li class="empty">No pages found. Try another search.</li>';

			},
			_renderItem: function(data){
				var temp = this.getDetailsTemplate();

				temp = fill(temp, {about: esc(data.about), website: safeUrl(data.website)});
				//get the elem and write to the more div
				var div = qs(".more", $parent(this.$elem, 'li'));
				div.innerHTML = temp;
			},
			_renderBookmarks: function(){
				var sHtml = "";
				for(var i in this.oModel.bookmark){

					var template = this.getBookmarkTemplate(),
					bookmark = this.oModel.bookmark[i];
					
					template = fill(template, {id: esc(i), name: esc(bookmark.name), icon: safeUrl(bookmark.icon), website: safeUrl(bookmark.website)});

					sHtml += template;					
				}

				this.$bookmark.innerHTML = sHtml || '<li class="empty">No bookmarks yet. Search and tap the star.</li>';
			},
			/**
			 * Binding Events
			 * Handler for Search and Click
			 */
			bindEvents: function(){
				$on(this.$search, "search", this.searchHandler.bind(this), true);
				var that = this, debounce = null;
				$on(this.$search, "input", function(e){
					clearTimeout(debounce);
					debounce = setTimeout(function(){ that.searchHandler(e); }, 500);
				}, false);
				$on(this.$list, "click", this.clickHandler.bind(this), false);
				$on(this.$bookmark, "click", this.clickHandler.bind(this), false);
			},
			searchHandler: function(e){
				var sInput = e.target.value.trim();
				if(sInput && (sInput !== this.oModel.query || this._searchFailed)){
					this.oModel.clearData();
					this.oModel.setQuery(sInput);
					this.getFBPages(sInput)
				}else if(!sInput){
					//clear
					this.oModel.clearData();
					this.$list.innerHTML = "";

				}

			},
			clickHandler: function(e){
				var elem = e.target,
				elemClass = e.target.className;

				e.preventDefault();
				switch (elemClass) {
				case "search-item-link":
					this.$elem = elem;
					this.readFBData();
					break;
				case "item-bookmark":
					this.$star = elem
					this.doBookmarking();
					break;
				case "unbookmark":
					this.$unfav = elem;
					this.unbookmark();
					break;
				case "list_link":
				case "bookmark_link":
					if(elem.getAttribute("href") && elem.getAttribute("href") !== "#"){
						window.open(elem.href, "_blank", "noopener,noreferrer");
					}
				}

			},
			/**
			 * unbookmark
			 */
			unbookmark : function(){
				var dataset = $parent(this.$unfav, "li").dataset,
				id = dataset.id;
				
				delete this.oModel.bookmark[id];
				this._renderBookmarks();
				this.oModel.syncToStorage();
			},
			/**
			 * Bookmark
			 */
			doBookmarking: function(){
				var dataset = $parent(this.$star, "li").dataset,
				id = dataset.id,
				name = dataset.name,
				website = dataset.website,
				icon = dataset.icon;

				if(!this.oModel.bookmark[id]){
					var o = {};
					o.name = name;
					o.icon = icon;
					o.website = website;

					this.oModel.bookmark[id] = o;

					this.$star.innerHTML = enums.fav;
				}else{
					delete this.oModel.bookmark[id];
					this.$star.innerHTML = enums.unfav;
				}

				this._renderBookmarks();
				this.oModel.syncToStorage();
			},
			/**
			 * Query/search for Facebook Pages using Graph API
			 */
			getFBPages: function(sInput){
				//JSONP call; sequence guard drops stale out-of-order responses
				var seq = (this._searchSeq = (this._searchSeq || 0) + 1), that = this;
				$ajax_get(enums.fbSearch+encodeURIComponent(sInput), function(data){
					if(seq === that._searchSeq){ that.onSearchDataGet(data); }
				});
			},
			onSearchDataGet: function(data){
				if(!data || data.error){ this._searchFailed = true; this.$list.innerHTML = '<li class="empty">Search failed. Set your own Facebook token in js/app.js (see README), then try again.</li>'; return; }
				this._searchFailed = false;
				this.oModel.addRaw(data);
				this._renderList();
			},
			/**
			 * Read for a entity using node Id using Graph API
			 */
			readFBData: function(){
				var id = $parent(this.$elem, "li").dataset.id,
				url = enums.fbRead.replace("{{id}}", encodeURIComponent(id));
				if(!this.oModel.read[id]){
					$ajax_get(url, this.onReadDataGet.bind(this));
				}else{
					this._renderItem(this.oModel.read[id]);
				}
			},
			onReadDataGet: function(data){
				var li = $parent(this.$elem, "li");
				if(!li){ return; }
				if(!data || data.error){
					var div = qs(".more", li);
					if(div){ div.innerHTML = '<p>Could not load details. Try again.</p>'; }
					return;
				}
				this.oModel.read[li.dataset.id] = data;
				this._renderItem(data);
			}
	};
	App.init();
})();