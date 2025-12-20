const countriesInfoObject = {
  countriesInfo : [],
  countriesInfoSorted: []
};


function debounce(fn, ms){
  let timer;
  return (...args)=>{
    clearTimeout(timer);
    timer = setTimeout(()=>fn(...args), ms);
  }
}

const worldMap = document.getElementById("world-map");
const heading1 = document.querySelector(".main-heading div h1");


worldMap.addEventListener("mouseover", (e) => {
  if (e.target.tagName === "path" || e.target.tagName === "PATH") {
    const path = e.target;
    heading1.textContent=e.target.getAttribute("title");
    path.parentNode.appendChild(path);
    path.classList.add("hovered");
  }
});

worldMap.addEventListener("mouseout", (e) => {
  if (e.target.tagName === "path" || e.target.tagName === "PATH") {
    heading1.textContent="Explore"
    e.target.classList.remove("hovered");
  }
});

function displayAndSetCountryOverlay({
  area, 
  capital: [capital] = [],
  cca2, 
  currencies = {}, 
  flags : {alt:flagsAlt = "", svg:flagsSvg, png:flagsPng} = {}, 
  latlng: [lat, lng] = [], 
  name: {common:commonName, official:officialName}, 
  population, 
  region
}){
    console.log("Info :-") 
    console.log(area);
    console.log(capital);
    console.log(cca2);
    console.log(currencies);
    console.log(flagsAlt);
    console.log(flagsSvg);
    console.log(lat);
    console.log(lng);
    console.log(commonName);
    console.log(officialName);
    console.log(population);
    console.log(region);
    
    const countryInfoOverlay = document.getElementById("country-info-overlay");

    const countryNameContainer = document.querySelector(".flag-info h2");
    const officialNameContainer = document.querySelector(".flag-info p");
    const flagImageContainer = document.querySelector(".image-container img");
    const flagInfoImageContainer = document.getElementById("flag-img");
    const globalRankContainer = document.querySelector(".global-rank p");
    const populationDensityContainer = document.querySelector(".population-density p");
    const populationContainer = document.querySelector(".population p");
    const areaContainer = document.querySelector(".area p");
    const regionContainer = document.querySelector(".region");
    const capitalContainer = document.querySelector(".capital");
    const regionRankContainer = document.querySelector(".region-rank");
    const countryDensityContainer = document.querySelector(".country-density");
    const countryRegionAverageContainer = document.querySelector(".region-average");
    const vsRegionContainer = document.querySelector(".vs-region");
    const latitudeContainer = document.querySelector(".latitude");
    const longitudeContainer = document.querySelector(".longitude");
    const currencyContainer = document.querySelector(".currency p");
    const regionRankAreaContainer = document.querySelector(".region-rank-area");

    countryNameContainer.textContent=commonName;
    officialNameContainer.textContent=officialName;

    flagImageContainer.setAttribute("src", flagsSvg);
    flagImageContainer.setAttribute("alt", flagsAlt);
    flagInfoImageContainer.setAttribute("src", flagsSvg);
    flagInfoImageContainer.setAttribute("alt", flagsAlt);

    populationDensityContainer.textContent=(population/area).toFixed(2);

    populationContainer.textContent = new Intl.NumberFormat("en", {notation: "compact", compactDisplay: "short", maximumFractionDigits: 2}).format(population);

    areaContainer.textContent = new Intl.NumberFormat("en", {notation: "compact", compactDisplay: "short", maximumFractionDigits: 2}).format(area);

    regionContainer.textContent=region;
    capitalContainer.textContent=capital;
    countryDensityContainer.textContent=(population/area).toFixed(2)+"/sq. km";

    const {sumPopulation:populationRegionSum , sumArea:areaRegionSum} = countriesInfoObject.countriesInfo.filter((value)=>value.region===region).reduce((accumulator, value)=>{
      accumulator.sumPopulation+=value.population;
      accumulator.sumArea+=value.area;
      return accumulator
    }, {sumPopulation: 0, sumArea:0});

    console.log(`${populationRegionSum} ${areaRegionSum}`)
    
    countryRegionAverageContainer.textContent = (populationRegionSum/areaRegionSum).toFixed(2)+"/sq. km";

    vsRegionContainer.textContent = ((populationRegionSum,areaRegionSum, population,area)=>{
      const regionDensity = populationRegionSum/areaRegionSum;
      const countryDensity = population/area;
      const vsRegion = ((countryDensity-regionDensity)/regionDensity)*100;
      return vsRegion.toFixed(2)+"%";
    })(populationRegionSum, areaRegionSum, population, area);

    latitudeContainer.textContent=((lat)=>lat>=0?`${lat}\u00B0 N`:`${-1*lat}\u00B0 S`)(lat);

    longitudeContainer.textContent=((lng)=>lng>=0?`${lng}\u00B0 E`:`${-1*lng}\u00B0 W`)(lng);

    currencyContainer.textContent=((currencies)=>{
      const [currencyKeys] = Object.keys(currencies);
      const {name, symbol} = currencies[currencyKeys];
      return `${symbol} ${name}`;
    })(currencies);
    
    const globalRank = countriesInfoObject.countriesInfo.findIndex(value => value.cca2 === cca2);
    globalRankContainer.textContent = "#"+(globalRank+1);
    regionRankContainer.textContent = globalRank+1;

    const globalRankArea = countriesInfoObject.countriesInfo.toSorted((a,b)=>b.area-a.area).findIndex(value => value.cca2 === cca2);
    regionRankAreaContainer.textContent = globalRankArea+1;

    const countrySVG = document.querySelector("#country-svg");
    const countrySVGPath = document.querySelector("#country-svg path")
    countrySVG.removeChild(countrySVGPath);
    const countryPath = document.getElementById(cca2);
    const clonedPath = countryPath.cloneNode(true);
    clonedPath.removeAttribute("id");
    clonedPath.removeAttribute("class");
    clonedPath.setAttribute("fill","#0093dcd4");
    countrySVG.appendChild(clonedPath);
    const bbox = clonedPath.getBBox();
    countrySVG.setAttribute(
      "viewBox",
      `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`
    );

    countryInfoOverlay.classList.remove("visibility-hidden");
    setTimeout(()=>{
      countryInfoOverlay.classList.add("fly-down");
    },100);
}

worldMap.addEventListener("click", (e) => {
  if (e.target.tagName === "path" || e.target.tagName === "PATH") {
    if(countriesInfoObject.countriesInfo instanceof Promise){
      console.log("It is a promise");
    }
    else{
      const [clickedCountryInfo] = countriesInfoObject.countriesInfo.filter((value) => value.cca2===e.target.getAttribute("id"));
      console.log(clickedCountryInfo);
      console.log(clickedCountryInfo.name);
      
      displayAndSetCountryOverlay(clickedCountryInfo);
    }
  }
});

function renderSearchResults(searchResults){
  const searchResultsShowContainer = document.querySelector(".search-results-scrollable");

  searchResultsShowContainer.replaceChildren();

  if(searchResults.length===0){
    const noResults = document.createElement("div");
    noResults.classList.add("no-results");

    const noResultsPara = document.createElement("p");
    noResults.textContent = "No Results Found"
    noResults.append(noResultsPara);

    searchResultsShowContainer.append(noResults);
  }
  else{
    searchResults.forEach(country => {
      const resultDiv = document.createElement("div");
      resultDiv.setAttribute("tabindex","-1")

      const countryNamePara = document.createElement("p");
      countryNamePara.textContent=country.name.common;
      const countryCodePara = document.createElement("p");
      countryCodePara.textContent=country.cca2;

      resultDiv.append(countryNamePara);
      resultDiv.append(countryCodePara);

      searchResultsShowContainer.append(resultDiv);
    });
  }  
}

const exploreSearch = document.getElementById("explore-search");
const searchResultsContainer = document.getElementById("search-results");
const searchResultsListContainer = document.querySelector(".search-results-scrollable");
const mapCard = document.querySelector(".map-description-holder"); 

let currentFocused = -1;

exploreSearch.addEventListener("focus", ()=>{
  searchResultsContainer.classList.remove("display-none");
  mapCard.classList.add("pointer-events-none");
  renderSearchResults(countriesInfoObject.countriesInfoSorted);
});

exploreSearch.addEventListener("blur", ()=>{
    searchResultsContainer.classList.add("display-none");
    mapCard.classList.remove("pointer-events-none");
});

exploreSearch.addEventListener("keydown", (e)=>{
  if(e.key.toLowerCase()==="arrowdown"){
    e.preventDefault();
    if(currentFocused<searchResultsListContainer.children.length){
      if(currentFocused>=0){
        searchResultsListContainer.children[currentFocused].classList.remove("focused");
      }
      currentFocused++;
      searchResultsListContainer.children[currentFocused].classList.add("focused");
      searchResultsListContainer.children[currentFocused].scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });
    }
  }

  else if(e.key.toLowerCase()==="arrowup"){
    e.preventDefault();
    if(currentFocused>0){
      if(currentFocused>=0){
        searchResultsListContainer.children[currentFocused].classList.remove("focused");
      }
      currentFocused--;
      searchResultsListContainer.children[currentFocused].classList.add("focused");
      searchResultsListContainer.children[currentFocused].scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });

    }
  }

  else if(e.key.toLowerCase()==="enter"){
    e.preventDefault();

    let currentFocusedElement = searchResultsListContainer.children[currentFocused];
    const firstSearchResultCCA2 = currentFocusedElement.querySelector("p:nth-of-type(2)");

    const [selectedCountry] = countriesInfoObject.countriesInfoSorted.filter(country=>country.cca2===firstSearchResultCCA2.textContent);

    displayAndSetCountryOverlay(selectedCountry);
    setTimeout(()=>{
      e.target.value="";
    },500);
  }
});

searchResultsListContainer.addEventListener("mousedown", (e)=>{
  const item = e.target.closest(".search-results-scrollable div");

  if(!item){
    return;
  }

  const cca2Para = item.querySelector("p:nth-of-type(2)");
  const selectedCountry = countriesInfoObject.countriesInfoSorted.find(country => country.cca2 === cca2Para.textContent);
  displayAndSetCountryOverlay(selectedCountry);
  setTimeout(()=>{
      exploreSearch.value="";
    },500);
});


function handleSearch(e){
  const query = e.target.value.trim().toLowerCase();

  const filteredCountries = countriesInfoObject.countriesInfoSorted.filter(country => (country.name.common.toLowerCase().includes(query) || country.cca2.toLowerCase().includes(query)))?.sort(
    (a,b)=>{
      if(a.name.common.toLowerCase().startsWith(query) && !b.name.common.toLowerCase().startsWith(query)){
        return -1;
      }
      
      else if (b.name.common.toLowerCase().startsWith(query) && !a.name.common.toLowerCase().startsWith(query)){
        return 1;
      }

      return 0;
    }
  )?? [];

  console.log(filteredCountries);

  renderSearchResults(filteredCountries);
  currentFocused=-1;
}

exploreSearch.addEventListener("input", debounce(handleSearch, 200));

const countryInfoOverlay = document.getElementById("country-info-overlay");
const countryOverlayBackButton = document.querySelector(".country-overlay-back-btn");

countryOverlayBackButton.addEventListener("click", ()=>{
  countryInfoOverlay.classList.remove("fly-down")
  countryInfoOverlay.classList.add("fly-up")
});

const fetchOverlay = document.querySelector("#fetch-overlay");
const mainBoard = document.querySelector(".main-grid");


function removeLoader(){
  fetchOverlay.classList.add("fly-up");
  setTimeout(()=>{
    fetchOverlay.classList.add("display-none");
    mainBoard.removeAttribute("inert");
  }, 1100);
}

function noLoaderExist(){
  fetchOverlay.classList.add("display-none");
}


function wait(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

const flagCard = document.querySelector(".flag-card")
const flagContainer = document.querySelector(".image-container");
const flagContainerCountryInfo = document.querySelector(".flag-info");

flagContainer.addEventListener("click", ()=>{
  flagCard.classList.remove("flip");
});

flagContainerCountryInfo.addEventListener("click", ()=>{
  flagCard.classList.add("flip")
});

async function fetchData(){
  try{
    let countryAPIData;
    let countryAPIDataSorted;
    if (sessionStorage.getItem("countriesInfo")===null){
      const response = await fetch("https://restcountries.com/v3.1/all?fields=name,cca2,capital,region,latlng,area,flags,population,currencies");
      if(!response.ok){
        throw new Error("Problem in fetching");
      }
      const data = await response.json();
      const countryInfo = data.toSorted((a,b)=> b.population-a.population);
      const countryInfoSorted = data.toSorted((a,b)=> a.name.common.localeCompare(b.name.common));
      sessionStorage.setItem("countriesInfo", JSON.stringify(countryInfo));
      sessionStorage.setItem("countriesInfoSorted", JSON.stringify(countryInfoSorted));
      console.log(sessionStorage.getItem("countriesInfo"));
      console.log(sessionStorage.getItem("countriesInfoSorted"));
      countryAPIData=countryInfo
      countryAPIDataSorted=countryInfoSorted;
      await wait(700); //just for the show
    }
    else{
      console.log("already cached")
      countryAPIData=JSON.parse(sessionStorage.getItem("countriesInfo"));
      countryAPIDataSorted=JSON.parse(sessionStorage.getItem("countriesInfoSorted"));
      await wait(400);
    }
    removeLoader();
    return [countryAPIData, countryAPIDataSorted];
  }
  catch(e){
    console.log(e);
  }  
}

async function storeWorldSVG(){
  const res = await fetch("/assets/logos/world.svg");
  const text = await res.text();

  const parser = new DOMParser();
  const worldSVG = parser.parseFromString(text, "image/svg+xml").documentElement;
  
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(worldSVG);

  sessionStorage.setItem("worldSVGString", svgString)
}

async function main() {
  [countriesInfoObject.countriesInfo, countriesInfoObject.countriesInfoSorted]= await fetchData();
  console.log(countriesInfoObject.countriesInfo);
  console.log(countriesInfoObject.countriesInfoSorted);
  await storeWorldSVG();
}

main()





