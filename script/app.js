/*------CONFIG DATA------------------------------------------------------------------------------*/
const siteApplicationName = 'sitename_app';
const ng = ['ngRoute', 'ngAnimate'];

const pagesPath = 'content/page';

const mainPages = [{
	Name: 'home',
	Title: 'Home',
	RelativeUrl: '/programmer/',
	PagePath: '/home/home.html',
	Controller: 'homeCtrl',
	ParentPageName: null
}, {
	Name: 'about',
	Title: 'About',
	RelativeUrl: '/about/',
	PagePath: '/about/about.html',
	Controller: 'aboutCtrl',
	ParentPageName: 'home'
}, {
	Name: 'services',
	Title: 'Services',
	RelativeUrl: '/services/',
	PagePath: '/services/services.html',
	Controller: 'servicesCtrl',
	ParentPageName: 'home'
}, {
	Name: 'contact',
	Title: 'Contact',
	RelativeUrl: '/contact/',
	PagePath: '/contact/contact.html',
	Controller: 'contactCtrl',
	ParentPageName: 'home'
}];

const breadcrumbMenu = [mainPages.find(page => !page.ParentPageName)];

/*------END CONFIG DATA--------------------------------------------------------------------------*/
/*--------------Setup site application-----------------------------------------------------------*/
var app = angular.module(siteApplicationName, ng);

function loadCSS(filename) {
	var file = document.createElement('link')
	file.setAttribute('rel', 'stylesheet')
	file.setAttribute('type', 'text/css')
	file.setAttribute('href', filename)
	document.getElementsByTagName('head')[0].appendChild(file)
}

app.config(function ($routeProvider, $compileProvider) {
	mainPages.forEach(function (page) {
		$routeProvider.when(page.RelativeUrl, {
			templateUrl: pagesPath + page.PagePath,
			controller: page.Controller
		});
	});
	$routeProvider.otherwise({ redirectTo: mainPages[0].RelativeUrl });
	$compileProvider.aHrefSanitizationWhitelist(/^\s*(https?|skype|tel|ftp|mailto|chrome-extension):/);

	if (/Mobi|Android/i.test(navigator.userAgent)) {
		loadCSS('style/mobile.css')
	} else {
		loadCSS('style/desktop.css')
	}
});

/*Controllers--------------------------------------------------------------------------------*/
app.controller('navigationCtrl', function ($scope) {
	$scope.currentYear = new Date().getFullYear();
	$scope.mainPages = mainPages;
	$scope.breadcrumbMenu = breadcrumbMenu;
	$scope.isToggleEscEnter = false;
	$scope.toggleEscEnter = function ($event) {
		var element = $event.currentTarget;
		if ($scope.isToggleEscEnter) {
			var items = document.getElementsByClassName('animate-show-hide-top');
			for (i = 0; i < items.length; i++) {
				items[i].classList.remove('ng-leave-top');
				items[i].classList.remove('ng-leave-top-active');
				items[i].classList.add('ng-enter-top');
				items[i].classList.add('ng-enter-top-active');
			}
			element.style.WebkitTransitionDuration = '0.33s';
			element.style.webkitTransform = 'rotate(0deg)';
			element.title = 'Esc';
			element.alt = 'Esc';
			$scope.isToggleEscEnter = false;
		} else {
			var items = document.getElementsByClassName('animate-show-hide-top');
			for (i = 0; i < items.length; i++) {
				items[i].classList.remove('ng-enter-top');
				items[i].classList.remove('ng-enter-top-active');
				items[i].classList.add('ng-leave-top');
				items[i].classList.add('ng-leave-top-active');
			}
			var items = document.getElementsByClassName('animate-show-hide-bottom');
			for (i = 0; i < items.length; i++) {
				items[i].classList.remove('ng-enter-bottom');
				items[i].classList.remove('ng-enter-bottom-active');
				items[i].classList.add('ng-leave-bottom');
				items[i].classList.add('ng-leave-bottom-active');
			}
			element.style.WebkitTransitionDuration = '0.33s';
			element.style.webkitTransform = 'rotate(180deg)';
			element.title = 'Enter';
			element.alt = 'Enter';
			$scope.isToggleEscEnter = true;
		}
	}

	angular.element(document).ready(function () {
		Array.from(document.getElementsByClassName('navigation-menu-li')).forEach(function (element) {
			var width = element.offsetWidth;
			element.style.width = 'calc(' + width + 'px + 0.7em)';
		});
	});
});

app.controller('homeCtrl', function ($scope, $http, $location) {
	initBreadcrumbMenu($location.path());

	$http.get(pagesPath + '/home/home.json', { cache: true })
		.then(function (response) {
			var data = response.data;
			$scope.textContent = data.TextContent;
			$scope.annotations = data.Annotations;
		})
		.catch(function (response) {
			console.log(response);
		});
});

app.controller('aboutCtrl', function ($scope, $http, $location) {
	initBreadcrumbMenu($location.path());

	$http.get(pagesPath + '/about/about.json', { cache: true })
		.then(function (response) {
			var data = response.data;
			data.Technologies.forEach(function (element) {
				element.ImageUrl = 'content/image/technology/' + element.ImageFileName;
			});
			$scope.images = data.Technologies;
			$scope.textContent = data.TextContent;
			$scope.annotations = data.Annotations;
		})
		.catch(function (response) {
			console.log(response);
		});
});

app.controller('servicesCtrl', function ($scope, $http, $location) {
	initBreadcrumbMenu($location.path())

	$http.get(pagesPath + '/services/services.json', { cache: true })
		.then(function (response) {
			var data = response.data;
			$scope.services = data.Services;
			$scope.annotations = data.Annotations;
		}).catch(function (response) {
			console.log(response);
		});

});

app.controller('contactCtrl', function ($scope, $http, $location) {
	initBreadcrumbMenu($location.path());

	$http.get(pagesPath + '/contact/contact.json', { cache: true })
		.then(function (response) {
			var data = response.data;
			$scope.contacts = data.Contacts;
			$scope.annotations = data.Annotations;
			$scope.email = '#';
			var emailObj = data.Contacts.find(element => element.Name == 'email');
			if (emailObj != null && typeof emailObj != 'undefined') {
				$scope.email = emailObj.Data;
			}
		}).catch(function (response) {
			console.log(response);
		});

	$scope.showSending = false;
	$scope.showSendingForm = true;
	$scope.message = '';
	
	$scope.$on('ngRepeatFinished', function () {
		var contactLinkElementsArray = Array.from(document.getElementsByClassName('contact-link-td'));
		if (contactLinkElementsArray.length) {
			const width = contactLinkElementsArray[0].offsetWidth;
			contactLinkElementsArray[0].style.width = width + 'px';
		}
	});
});

app.directive('onFinishRender', function ($timeout) {
	return {
		restrict: 'A',
		link: function (scope, element, attr) {
			if (scope.$last === true) {
				$timeout(function () {
					scope.$emit('ngRepeatFinished');
				});
			}
		}
	};
});

/*End Controllers----------------------------------------------------------------------------*/

/*Componets----------------------------------------------------------------------------------*/
app.component('annotation', {
	templateUrl: pagesPath + '/annotation/annotation.html',
	bindings: {
		source: '='
	}
});

/*End Componets------------------------------------------------------------------------------*/

/*--------------End Setup site application-------------------------------------------------------*/
function initBreadcrumbMenu(path) {
	var page = (mainPages.find(function (p) { return p.RelativeUrl == path; }));
	if (page) {
		breadcrumbMenu.length = 0;
		breadcrumbMenu.push(page);
		var parentPageName = page.ParentPageName;
		while (parentPageName) {
			var parentPage = (mainPages.find(function (p) { return p.Name == parentPageName; }));
			breadcrumbMenu.unshift(parentPage);
			parentPageName = parentPage.ParentPageName;
		}
	}
}

