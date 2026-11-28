//Checks if this is actually the Google search engine and not some other site.
function checkIfRun(){
    //Don't run script if not on a google domain. Check the hostname and not the whole url, otherwise a page like https://example.com/?ref=www.google.com would also pass.
    if(!isGoogleSearchHost())
        return false;

    const elements = document.getElementsByTagName("html");

    for(let element of elements){
        const itemTypeValue = element.getAttribute('itemtype');        
        
        //Only run script if we are on the search results page.
        if(itemTypeValue !== null){
            if(itemTypeValue.includes('SearchResultsPage'))
                return true;
            else
                return false;
        }
    }
}

if(checkIfRun()){
    //Initialization///////////////////////////////////////////////////////////

    let configuration = {
        "removeUrl" : false,
        "removeArrow" : false,
        "moveUrl": false,
        "colorUrl": false,
        "adsDisplay" : "normal", //"remove", "standOut1", "standOut2"
        "searchWidget": false,
        "askWidget": false,
        "twitterWidget": false,
        "newsWidget": false,
        "mapsWidget": false,
        "sideBarWidget": false,
        "ratingsWidget": false,
        "urlColor" : "#008000",
        "adBackgroundColor" : "#faebd7",
        "removeEmojis": false,
        "youtubeWidtget": false,
        "images": false,
        "mapsFindResultsOnWidget": false,
        "thingsToDoWidget": false,
        "thingsToKnowWidget": false,
        "imagesWidget": false,
        "featuredSnippet": false,
        "dictionaryWidget": false,
        "businessesWidget": false,
        "topSightsWidget": false,
        "otherMessages": false,
        "siteFavicons": false,
        "videoTumbnails": false,
        "aboutWidget": false,
        "popularExploreBuyWidget": false,
        "theme": "light",
        "aiModeTab": false,
        "aiModeButtons": false,
        "shortVideosWidget": false,
        "relatedProductsServicesWidget": false,
        "placesToVisitWidget": false
    };

    chrome.storage.sync.get(['configuration'], function(storedConfiguration) {
        if ('configuration' in storedConfiguration) { // if there is a stored configuration already
            sendToMain(storedConfiguration);
        }
        else { // if there is no stored configuration yet = extension hasn't been used yet
            chrome.storage.sync.set({'configuration': configuration}, function(){}); // store the default configuration
            chrome.storage.sync.get(['configuration'], function(storedConfiguration) {
                sendToMain(storedConfiguration);
            });
        }
    });

    //Set configuration object to the saved one and set run main function.
    function sendToMain(storedConfiguration) {
        configuration = storedConfiguration;
        modifySearchResults(configuration["configuration"]);
    }

    //Register ajax event listener to listen for requests so we can reapply the styling on endless scroll page refresh.
    var requestObserver = new PerformanceObserver( onRequestsObserved );
    requestObserver.observe( { type: 'resource' } );

    function onRequestsObserved(batch) {
        const entries = batch.getEntries();

        let requestWasMade = false;
        for(let entry of entries){
            //Check if the entry is a XHR or fetch.
            if (entry.initiatorType === 'xmlhttprequest' || entry.initiatorType === 'fetch') {
                //Check if this is a request for more search results.
                if (entry.name.includes('search?')) {
                    requestWasMade = true;
                    break;
                }
            }
        }

        if(requestWasMade){
            chrome.storage.sync.get(['configuration'], function(storedConfiguration) {
                modifySearchResults(storedConfiguration["configuration"]);
            });
        }
    }
}

//Only the search engine itself(www.google.com, google.de, google.co.uk, ...) and not other Google sites like myaccount.google.com.
function isGoogleSearchHost(){
    return /^(www\.)?google\.(com?\.)?[a-z]{2,3}$/.test(window.location.hostname);
}

//Checks if this is the Google homepage(the page with just the search box). It isn't a search results page so only the homepage options are applied there.
function checkIfHomePage(){
    if(!isGoogleSearchHost())
        return false;

    return window.location.pathname == "/" || window.location.pathname == "/webhp";
}

if(checkIfHomePage()){
    chrome.storage.sync.get(['configuration'], function(storedConfiguration) {
        if('configuration' in storedConfiguration)
            modifyHomePage(storedConfiguration["configuration"]);
    });
}

////////////////////////////////////////////////////////////////////////


//Receive data from popup.js////////////////////////////////////////////

chrome.runtime.onMessage.addListener(receivedMessage);

function receivedMessage(message, sender, response){
    //This script is loaded on every page, so only apply the changes if this is the Google search results page(and not some other site that happens to be open when the settings are changed).
    if(checkIfRun())
        modifySearchResults(message["configuration"]);
    else if(checkIfHomePage())
        modifyHomePage(message["configuration"]);
}

/////////////////////////////////////////////////////////////////////////


//Main Function//////////////////////////////////////////////////////////

function modifySearchResults(configuration){
    //Remove Url////////////////////////////////////////////////////////
    if(configuration.removeUrl){
        //Remove url and icon.
        removeElements(".byrV5b", 0);
        //Remove url and icon on the litle pages thingy that appears.
        removeElements(".qdrjAc", 0);

        //Decrease distance between results.
        //If this is left enabled the results will have no spacing between them whatsoever.
        //Seems like this isn't needed anymore?
        /*let elements = document.getElementsByClassName("TbwUpd");
        for (let i = 0; i < elements.length; i++){
            br = elements[i].parentNode.getElementsByTagName('br');
            if(br.length != 0)
                br[0].parentNode.removeChild(br[0]);
        }*/
    }


    //Remove arrows at the end of urls////////////////////////////////////
    if(configuration.removeArrow || configuration.removeUrl || configuration.moveUrl){
        //Remove arrow.
        removeElements(".B6fmyf", 0);
        //Remove arrow from ad.
        removeElements(".e1ycic", 0);
        //Remove 3 dots if present instead of arrow.
        removeElements(".D6lY4c", 0);
        //Remove 3 dots if present instead of arrow in ads.
        removeElements(".ONMH0e", 0);

        //removeElements(".rIbAWc", 0); //causes problem by hiding the tools as the same class is also used there: https://github.com/EECSB/Google-Search-Customizer/issues/16
    }


    //Modify Ads///////////////////////////////////////////////////////////////////////
    if(configuration.adsDisplay == "standOut1" || configuration.adsDisplay == "standOut2"){
        //Make ad more obvious.
        //Older layout: a "Sponsored" label on every ad(.U3A9Ac.qV8iec). Newer layout: one "Sponsored Results" heading(.L8u9l) above each group of ads.
        let element = [...document.querySelectorAll(".U3A9Ac.qV8iec")];
        for (let adBlock of getAdBlocks())
            element.push(...adBlock.querySelectorAll(".L8u9l"));

        for (let i = 0; i < element.length; i++){
            element[i].style.color = "green";
            element[i].style.border = "1px solid green";
            element[i].style.borderRadius = "5px";
            element[i].style.margin = "0px";
            element[i].style.padding = "0px 5px 0px 5px";

            if(configuration.adsDisplay == "standOut2"){
                element[i].style.backgroundColor = configuration.adBackgroundColor;
            }
        }

        if(configuration.adsDisplay == "standOut2"){
            let adElements = getAdBlocks();

            //Color ads if any are present.
            if(adElements != undefined){
                for (let adElement of adElements){
                    if(adElement.innerHTML != ""){
                        //Color ads.
                        adElement.style.backgroundColor = configuration.adBackgroundColor;
                        adElement.style.padding = "10px";

                        //Apply background color to every child element
                        const childElements = adElement.querySelectorAll('*');
                        for (let child of childElements)
                            child.style.backgroundColor = configuration.adBackgroundColor;
                    }
                }
            }
        }
    }else if(configuration.adsDisplay == "remove"){
        //Remove whole ad section(top).
        removeElements("#tads", 0);
        //Remove whole ad section(bottom).
        removeElements("#tadsb", 0);
        //Remove whole ad section.
        removeElements(".ads-ad", 0);
        //Remove ad sections placed between the search results.
        for (let adBlock of getAdBlocks())
            adBlock.style.display = 'none';

        //If top ads are present move up search results to reduce the gap.
        //Disable this as in come cases the search results will go over the top bar.
        //if(document.getElementById("tads") != null)
        //    document.getElementById("center_col").style.top = "-80px";
    }
    
    /*
    //Move Url////////////////////////////////////////////////////////////////
    if(configuration.moveUrl){
        //Push url and favicon under title.
        const elements = document.querySelectorAll('h3.LC20lb');
        for(let element of elements){
            element.style.marginTop = '0';
            element.style.marginBottom = '0'; //element.nextSibling.clientHeight + "px"; //Same as the height of the url div

            element.nextSibling.style.marginTop = 50 + "px"; //Same as height of the h3 element before it. //element.clientHeight
        }

        //Decrease vertical spacing between results.
        const searchResults = document.querySelectorAll('.g.Ww4FFb.vt6azd.tF2Cxc.asEBEc');
        for(let result of searchResults){
            result.style.marginBottom = '0';
        }
    }


    //Move Url(within Ads)////////////////////////////////////////////////////
    if(configuration.moveUrl && (configuration.adsDisplay != "remove")){
        //Push url and favicon under title.
        const elements = document.querySelectorAll('.CCgQ5.vCa9Yd.QfkTvb.N8QANc.Va3FIb.EE3Upf');
        for(let element of elements){
            element.style.marginTop = '0';
            element.style.marginBottom = element.nextSibling.clientHeight + "px"; //Same as the height of the url div

            element.nextSibling.style.marginTop = element.clientHeight + "px"; //Same as height of the h3 element before it.
        }
        
        //Decrease vertical spacing between results.
        const searchResults = document.querySelectorAll('.wHYlTd'); //wHYlTd Ww4FFb vt6azd tF2Cxc asEBEc
        for(let result of searchResults){
            result.style.marginBottom = '0';
        }
        
        const searchResults2 = document.querySelectorAll('.JCZQSb');
        for(let result of searchResults2){
            result.parentNode.parentNode.style.marginTop = '0';
            result.parentNode.parentNode.style.marginBottom = '0';
        }
        

        //If top ads are present move up search results to reduce the gap.
        //Disable this as in come cases the search results will go over the top bar.
        //if(document.getElementById("tads") != null)
        //   document.getElementById("center_col").style.top = "-80px";
    }
    */


    

    //Remove Widgets///////////////////////////////////////////

    if(configuration.adsDisplay == "remove"){
        //Don't apply this if the shopping tab is selected. 
        //sclient=gws-wiz-modeless-shopping seems to only be present in the shopping tab. However it's not present when you first switch from the search tab to the shopping tab, only when subsequent searches are done in the shopping tab.
        //udm=28 seems to be the parameter that selects the shopping tab. For example, if udm=15 is used the "Things to do" tab will be selected.
        if(!window.location.href.includes("sclient=gws-wiz-modeless-shopping") && !window.location.href.includes("udm=28"))
        {
            removeElements(".IhvZRb", 2); //Ads in side bar widget
            removeElements(".T98FId", 2); //Ads in search results(as widget or "Popular products widget")
    
            removePaddingBeforeWidget(".T98FId", 2);
        }
    }
    

    if(configuration.searchWidget){
        removeElements("#bres", 0);
        removeElements(".O3JH7", 2);

        removeElements(".YR2tRd", 2);
        
        removeElements(".O8VmIc", 2); //Search widget in image search.
    }

    if(configuration.askWidget){
        removeElements(".JolIg", 4); //Not sure if still needed?
        removeElements(".EN1f2d", 4);

        removeElements(".Okagcf", 1); //For widgets inline/embedded into the search result.

        removePaddingBeforeWidget(".EN1f2d", 4);
    }
        
    if(configuration.twitterWidget){
        removeElements(".otisdd", 2); //Doesn't seem to work anymore but I will leave it here in case this class is used only in certain cases for the twitter widget.
        //removeElements(".M42dy", 8);
        removeElementsFromTo(".M42dy", ".ULSxyf", 8);

        removePaddingBeforeWidget(".otisdd", 6); //Doesn't seem to work anymore but I will leave it here in case this class is used only in certain cases for the twitter widget.
        //removePaddingBeforeWidget(".M42dy", 8);
        removePaddingBeforeWidgetFromTo(".M42dy", ".ULSxyf", 8);
    }
        
    if(configuration.newsWidget){
        removeElements(".AHFbof", 4); //Class not always present in news widget.
        removeElements(".aUSklf", 4);
        removeElements(".yG4QQe", 2);

        removePaddingBeforeWidget(".AHFbof", 4); //Class not always present in news widget.
        removePaddingBeforeWidget(".aUSklf", 4);
    }

    if(configuration.mapsWidget){
        removeElements(".AEprdc", 1); //Not sure if this class is still relevant.
        removeElements(".kqmHwe", 1);

        removeElementsFromTo(".Qq3Lb", ".ULSxyf", 4);

        removePaddingBeforeWidget(".kqmHwe", 4);
        removePaddingBeforeWidgetFromTo(".Qq3Lb", ".ULSxyf", 3);

        //Map + Images widget
        removeElements(".Lx2b0d", 12);

        //City name
        removeElements(".XqFnDf", 0);
    }

    if(configuration.mapsFindResultsOnWidget){
        removeElements("#i4BWVe", 1);

        removePaddingBeforeWidget("#i4BWVe", 1);
    }

    if(configuration.youtubeWidtget){ 
        removeElements(".uVMCKf", 0);
        removeElements(".PYmpec", 4);
        
        //removePaddingBeforeWidget(".uVMCKf", 2);
    }

    if(configuration.shortVideosWidget){
        removeShortVideosWidget();
    }

    if(configuration.sideBarWidget){
        removeElements(".liYKde", 1);
        removeElements(".Lj180d", 6);
        removeElements(".TQc1id", 0);
    }

    if(configuration.ratingsWidget){
        removeElements(".liYKde", 1);
        removeElements(".dhIWPd", 1);
        removeElements(".fG8Fp", 1);
        removeElements(".smukrd", 1);
    }

    if(configuration.thingsToDoWidget){
        ///Not sure if still needed? //////////////
        removeElements(".IYoemc", 3);
        removePaddingBeforeWidget(".IYoemc", 3);
        ///////////////////////////////////////////
        
        removeElements(".NfrtPd.UE0K3b.QsV5nc", 7);
        removePaddingBeforeWidget(".NfrtPd.UE0K3b.QsV5nc", 7);
    }

    //Not in the Shopping tab as the widget is only in the "All" tab, there its class is on the filters.
    if(configuration.thingsToKnowWidget && !isShoppingTab()){
        removeElements(".dnXCYb", 7);
    }

    //Not in the Images tab as the images are the search results there.
    if(configuration.imagesWidget && !isImagesTab()){
        removeElements("#iur", 3);
        removeElements(".hisnlb", 8); 
        
        removePaddingBeforeWidget("#iur", 3); 
    }

    if(configuration.featuredSnippet){
        removeElements("#Odp5De", 0);
        removeElements(".yKMVIe", 10);
        
        //AI Overview
        removeElements(".Wm5I1e", 0);
        removeElements(".YzCcne", 0);
    }
    
    if(configuration.dictionaryWidget){
        removeElements(".bH1Fqd", 13);

        removePaddingBeforeWidget("#iur", 4);
    }

    if(configuration.businessesWidget){
        removeElements(".ixfGmd", 3);

        removePaddingBeforeWidget(".ixfGmd", 3);
    }

    if(configuration.topSightsWidget){
        removeElements(".UXerFf", 6);

        removePaddingBeforeWidget(".UXerFf", 6);
    }

    if(configuration.otherMessages){
        removeElements(".WcS13d", 1);

        removePaddingBeforeWidget(".WcS13d", 3);
    }
    
    if(configuration.siteFavicons){
        removeElements(".H9lube", 0);
        removeElements(".DDKf1c", 0);
    }

    //Not in the Images and Shopping tabs as the "About" widget is only in the "All" tab, there its classes are on the results and the filter chips.
    if(configuration.aboutWidget && !isImagesTab() && !isShoppingTab()){ //Removes cast, movie/games reviews, key moments video section in search result, Episodes,
        removeElements(".bzXtMb", 0);
        removeElements(".yTFeqb.wp-ms.oJxARb.nBWfrd.VE2Ztc", 3);
        removeElements(".GJi8Lc", 6);

        //Stuff like conversion tables, etc...
        removeElements(".dG2XIf", 3);
    }

    
    //Not in the Shopping tab as the products are the search results there.
    if(configuration.popularExploreBuyWidget && !isShoppingTab()){
        //Going a fixed number of parents up from ".ednlu.GAJC" now reaches #rso(all of the results), so hide the result block around it instead("Popular products", "More products").
        removeClosestParents(".ednlu.GAJC", ".MjjYud");//removeElements(".aJegcc", 1);
        removeElements(".OTMJR.IFnjPb.SlP8xc.RES9jf", 4);
        removeElements("#sho-qu__spinnerContainer", 8);
    }


    if(configuration.relatedProductsServicesWidget){
        removeElements("#HbKV2c", 0);
    }

    if(configuration.placesToVisitWidget){
        removeElements(".J1FGbf", 16);
    }


    //Images next to/in some search results
    //Not in the Images tab as the images are the search results there.
    if(configuration.images && !isImagesTab()){
        removeElements(".LnCrMe", 0);
        removeElements(".Sth6v", 0);
        removeElements(".AzcMvf", 1);
        removeElements(".SuXxEf", 0);

        removeElements(".kb0PBd.cvP2Ce.LnCrMe", 0);
        removeElements(".kb0PBd.cvP2Ce.LnCrMe.QgmGr", 0);
        removeElements(".EPx5le", 2);

        //////////////////////////////////////////////
        //Remove maybe?

        removeElements(".W27f5e", 1); //Not sure if still needed.

        ApplyToClass("SD80kd", function(element){ //Not sure if still needed.
            element.style.display = "none";
        });
        
        removeElements(".fWhgmd", 4); //Not sure if still needed.

        //////////////////////////////////////////////
    }

    //Video thumbnails next to/in some search results
    if(configuration.videoTumbnails){
        removeElements(".gY2b2c", 0);
    }

    //Remove Ai Mode tab
    if(configuration.aiModeTab){
        removeAiModeTab();
    }
    
    //Color Url////////////////////////////////////////////////////////////////
    if(configuration.colorUrl){
        //Set url color
        setUrlColor(configuration.urlColor);
        //Set url color in ads.
        setUrlColorAds(configuration.urlColor);
    }

    //Remove emojis//////////////////////////////////////////////////////////////
    if(configuration.removeEmojis){
        //Make list of elements to be processed.
        let listOfElementLists = [
            document.getElementsByClassName("LC20lb"), 
            document.getElementsByClassName("st"),
            document.getElementsByClassName("cbphWd"),
            document.getElementsByClassName("fl"),
            document.getElementsByClassName("VwiC3b")
        ]; 

        //For each element remove the emojis from its text. Only the text nodes are changed so the markup inside the element(bold search terms, links, ...) is kept.
        forEachDoThis(listOfElementLists, function(element){
            const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
            while(walker.nextNode()){
                const textNode = walker.currentNode;
                const cleanedString = removeEmojisFromText(textNode.nodeValue);
                if(textNode.nodeValue != cleanedString)
                    textNode.nodeValue = cleanedString;
            }
        });
    }
}

////////////////////////////////////////////////////////////////////////////////



//Homepage///////////////////////////////////////////////////////////////////////

//The AI buttons on the homepage: the "AI Mode" button in the search box and the "Create images", "Ask about files" and "Brainstorm"
//buttons under it. "I'm Feeling Lucky" is in the same row with the same class, but it also has lsjMhf(older layout) or ekr9Cb(newer layout) so it's kept.
const aiModeButtonsSelectors = [
    ".plR5qb",
    ".jLddNe:not(.lsjMhf)",
    ".elRzpc:not(.ekr9Cb)"
];

function modifyHomePage(configuration){
    //Unlike the search results, the homepage redraws its buttons as you use it(after typing in the search box for example), so they are
    //hidden with a stylesheet that keeps applying instead of hiding the elements once. Removing the stylesheet shows them again right away.
    let style = document.getElementById("gscAiModeButtons");

    if(configuration.aiModeButtons){
        if(style == null){
            style = document.createElement("style");
            style.id = "gscAiModeButtons";
            style.textContent = aiModeButtonsSelectors.join(", ") + " { display: none !important; }";
            document.head.appendChild(style);
        }
    }else if(style != null){
        style.remove();
    }
}

////////////////////////////////////////////////////////////////////////////////



//Search results modification functions/////////////////////////////////////////

function removePaddingBeforeWidgetFromTo(name, parentName, maxParentNum){
    let elements = document.querySelectorAll(name);

    for (let i = 0; i < elements.length; i++){
        let node = getParentNodeFromTo(elements[i], parentName, maxParentNum);

        if(node != undefined && node != null){
            let prevNode = node.previousElementSibling;
            if(prevNode != undefined)
                prevNode.style.margin = "0px";
            else
                node.style.margin = "0px";
        }
    }
}

function removePaddingBeforeWidget(name, parentNum){
    let elements = document.querySelectorAll(name);

    for (let i = 0; i < elements.length; i++){
        let node = getParentNode(elements[i], parentNum);

        if(node != undefined){
            let prevNode = node.previousElementSibling;
            if(prevNode != undefined)
                prevNode.style.margin = "0px";
            else
                node.style.margin = "0px";
        }
    }    
}

function removeAiModeTab(){
    //Don't remove anything if AI Mode itself is open.
    if(getUrlParameter(window.location.search, "udm") == "50")
        return;

    //The class names of the tab keep changing(".olrp5b" doesn't work anymore), so look for the links to AI Mode instead as they always have the udm=50 url parameter.
    const links = document.querySelectorAll('a[href*="udm=50"]');

    for(let link of links){
        //Skip links that only contain "udm=50" as part of some other value(udm=500, ...).
        if(getUrlParameter(link.search, "udm") != "50")
            continue;

        //Remove the whole tab if the link is in the tab bar, otherwise remove just the link(for example the "Dive deeper in AI Mode" button).
        let node = link.closest('[role="navigation"] [role="listitem"]');
        if(node == null)
            node = link;

        node.style.display = 'none';
    }
}

//Removes the "Short videos" widget(the carousel of short clips with the "More short videos" button under it). The widget
//links to the Short videos tab(udm=39), which is a lot more stable than the generated class names around it.
function removeShortVideosWidget(){
    //The widget is only shown in the "All" tab, in the Short videos tab itself these links are the results.
    if(getUrlParameter(window.location.search, "udm") == "39")
        return;

    const links = document.querySelectorAll('a[href*="udm=39"]');

    for(let link of links){
        //Skip links that only contain "udm=39" as part of some other value(udm=390, ...).
        if(getUrlParameter(link.search, "udm") != "39")
            continue;

        //Leave the "Short videos" tab in the tab bar alone, it isn't the widget.
        if(link.closest('[role="navigation"]') != null)
            continue;

        const widget = link.closest(".MjjYud, .ULSxyf, .g");

        if(widget != null && !isResultsContainer(widget))
            widget.style.display = 'none';
    }

    //Fallback for when the "More short videos" button isn't shown under the carousel.
    removeElementsFromTo(".XNfAUb", ".MjjYud", 6);
}

function setUrlColor(urlColor){
    if(urlColor != ""){
        let listOfElementLists = [
            document.getElementsByClassName("qLRx3b"), //url part
            document.getElementsByClassName("ylgVCe"), //url part
        ]

        //Set the text color for each element.
        forEachDoThis(listOfElementLists, function(element){
            element.style.color = urlColor;
        });

        //Apply to the child of byrV5b //Not the nicest implementation but it's good enough for now.
        const elements = document.getElementsByClassName("byrV5b");
        for(let element of elements){
            //children and not childNodes: text nodes have no style and would throw, which stops every setting applied after this one.
            for(let child of element.children){
                child.style.color = urlColor;
            }
        }
    }
}

function setUrlColorAds(urlColor){
    if(urlColor != ""){
        let urls = document.getElementsByClassName("x2VHCd"); 

        for(let i = 0; urls.length > i; i++)
            urls[i].style.color = urlColor;
    }
}

////////////////////////////////////////////////////////////////////////////////



//Utils/////////////////////////////////////////////////////////////////////////

function removeElements(selector, parentNum){
    const elements = document.querySelectorAll(selector);

    for (let i = 0; i < elements.length; i++){
        let node = getParentNode(elements[i], parentNum);

        if(!isResultsContainer(node))
            node.style.display = 'none';
    }
}

//Google reuses some of its classes on the containers that hold all of the search results. "bzXtMb" for
//example marks the "About" widget in the "All" tab, but in the "Images" tab it's on #center_col itself and
//in AI Mode it's on a container around the whole answer(AI Mode has no #center_col, only the main landmark).
//Hiding a container like that removes every result on the page, so never do it.
function isResultsContainer(node){
    const containers = '#center_col, #rso, #search, [role="main"]';

    return node.matches(containers) || node.querySelector(containers) != null;
}

//Returns the ad sections on the page: the top/bottom ones(#tads, #tadsb, #bottomads) and the ones Google now also places between
//the search results(a .MjjYud result block with a random id inside). Every text ad has the data-text-ad attribute, so find them through that.
function getAdBlocks(){
    const adBlocks = new Set();

    //When there are no ads these are still present, but only with empty placeholders inside.
    for (let adBlock of document.querySelectorAll('#tads, #tadsb, #bottomads'))
        if(adBlock.innerText.trim() != "")
            adBlocks.add(adBlock);

    for (let ad of document.querySelectorAll('[data-text-ad]')){
        const adBlock = ad.closest('#tads, #tadsb, #bottomads, .MjjYud');

        if(adBlock != null && !isResultsContainer(adBlock))
            adBlocks.add(adBlock);
    }

    return [...adBlocks];
}

//Hides the closest parent matching parentSelector of every element matching selector.
function removeClosestParents(selector, parentSelector){
    const elements = document.querySelectorAll(selector);

    for (let i = 0; i < elements.length; i++){
        const node = elements[i].closest(parentSelector);

        if(node != null && !isResultsContainer(node))
            node.style.display = 'none';
    }
}

function removeElementsFromTo(name, parentName, maxParentNum){
    if(name[0] == '.'){
        name = name.replace('.', '');
        const elements = document.getElementsByClassName(name);

        for (let i = 0; i < elements.length; i++){
            let node = getParentNodeFromTo(elements[i], parentName, maxParentNum);
            if(node != null)
                node.style.display = 'none';
        }
    }else if(name[0] == '#'){
        name = name.replace('#', '');
        const element = document.getElementById(name);

        if(element != null){
            let node = getParentNodeFromTo(element, parentName, maxParentNum);
            if(node != null)
                node.style.display = 'none';
        }
    }else{
        throw "Undefined element!";
    }
}

function getParentNodeFromTo(element, parentName, maxParentNum){
    let parent = element;
    let returnParent = null;

    for(let i = 0; maxParentNum > i; i++){
        parent = parent.parentElement;

        //Stop at the top of the document instead of throwing.
        if(parent == null)
            break;

        if(parentName[0] == '.'){
            let parentNameTrimmed = parentName.substring(1)
            if(typeof parent.className == 'string' && parent.className.includes(parentNameTrimmed)){
                returnParent = parent;
                break;
            } 
        }else if(parentName[0] == '#'){
            if(parentName == '#' + parent.id){
                returnParent = parent;
                break;
            } 
        }
    }

    return returnParent;
}

function getParentNode(element, parentNum){
    let parent = element;

    for(let i = 0; parentNum > i; i++){
        //Stop at the top of the document. Going past it returns nodes without a style to set,
        //which throws and aborts every option that is applied after this one.
        if(parent.parentElement == null)
            break;

        parent = parent.parentElement;
    }

    return parent;
}

function ApplyToClass(className, delegate){
    let elements = document.getElementsByClassName(className);

    for (let i = 0; i < elements.length; i++)
        delegate(elements[i]);
}

function forEachDoThis(listOfElementLists, delegate){
    for(let elementList of listOfElementLists){
        for(let element of elementList){
            delegate(element);
        }
    }
}

function insertAfter(newNode, referenceNode) {
    referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
}

//Removes the emojis from the text but keeps other symbols(quotes, dashes, ellipsis, currency signs, trademark/copyright signs, arrows, stars, check marks, ...).
function removeEmojisFromText(text){
    //Pictographs with their skin tones, variation selectors and tags(subdivision flags) and ZWJ sequences of them(like the family emoji: man ZWJ woman ZWJ girl).
    const pictographSequences = /\p{Extended_Pictographic}[\p{Emoji_Modifier}\uFE0E\uFE0F\u{E0020}-\u{E007F}]*(?:\u200D\p{Extended_Pictographic}[\p{Emoji_Modifier}\uFE0E\uFE0F\u{E0020}-\u{E007F}]*)*/gu;

    return text
        .replace(pictographSequences, function(sequence){
            //ZWJ sequences, skin tones and U+FE0F(emoji variation selector) always make it an emoji.
            if(/[\u200D\uFE0F\p{Emoji_Modifier}]/u.test(sequence))
                return '';

            //U+FE0E(text variation selector) makes it text.
            if(sequence.includes('\uFE0E'))
                return sequence;

            //Otherwise it depends on the symbol: smileys, U+2B50(star), U+2705(check mark button), ... are shown as emojis
            //while U+2122(trademark), U+00A9(copyright), U+2194(left right arrow), U+2764(heart), ... are shown as text(unless followed by U+FE0F).
            //Pictographs outside the BMP(U+1F3F3 white flag, U+1F170 "A" button, ...) have no text version in regular fonts so they are always shown as emojis.
            return /^(?:\p{Emoji_Presentation}|[\u{10000}-\u{10FFFF}])/u.test(sequence) ? '' : sequence;
        })
        //Flags(made of two regional indicator letters).
        .replace(/\p{Regional_Indicator}/gu, '')
        //Keycaps(digit/#/* + U+FE0F + U+20E3), keep the digit/symbol itself.
        .replace(/([#*0-9])\uFE0F?\u20E3/g, '$1')
        //Leftover skin tones, emoji variation selectors and tags.
        .replace(/[\p{Emoji_Modifier}\uFE0F\u{E0020}-\u{E007F}]/gu, '');
}

//Gets the value of a parameter from the query string of an url(the "search" part of window.location or of a link).
function getUrlParameter(search, name){
    return new URLSearchParams(search).get(name);
}

//udm=2 selects the Images tab(tbm=isch is the older parameter for it).
//Just checking if the url includes "udm=2" isn't enough as that would also match udm=28(the Shopping tab).
function isImagesTab(){
    return getUrlParameter(window.location.search, "udm") == "2" || getUrlParameter(window.location.search, "tbm") == "isch";
}

//udm=28 selects the Shopping tab(tbm=shop is the older parameter for it).
function isShoppingTab(){
    if(getUrlParameter(window.location.search, "udm") == "28" || getUrlParameter(window.location.search, "tbm") == "shop")
        return true;

    //Older layouts of the Shopping tab link to "/shopping" from the search form.
    const searchForm = document.getElementById("searchform");
    if(searchForm != null){
        const links = searchForm.getElementsByTagName("a");
        for(let link of links){
            if(link.href.includes("/shopping?sca_esv"))
                return true;
        }
    }

    return false;
}

/////////////////////////////////////////////////////////////////////////////////
