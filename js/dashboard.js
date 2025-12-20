// get data from sessionStorage

const countriesInfo = JSON.parse(sessionStorage.getItem("countriesInfo"));
const countriesInfoSorted = JSON.parse(sessionStorage.getItem("countriesInfoSorted"));
let countriesInfoSortedInput = countriesInfo;
let countriesInfoFiltered = countriesInfo;

const worldSVGString = sessionStorage.getItem("worldSVGString");
const parser = new DOMParser();
const worldSVG = parser.parseFromString(worldSVGString, "image/svg+xml").documentElement;

//set dashboard overall information

const countriesNumberContainer = document.querySelector(".countries-number p");
const countriesTotalPopulationContainer = document.querySelector(".countries-population p");
const countriesTotalAreaContainer = document.querySelector(".countries-area p");
const countriesOverallPopDensity = document.querySelector(".countries-avg-area-density p");

(function setDashboardInfo(){
    //total countries number
    countriesNumberContainer.textContent = countriesInfo.length;

    //total world population, area and population density
    const {totalPopulation, totalArea} = countriesInfo.reduce((accumulator, country)=>{
        accumulator.totalPopulation+=country.population;
        accumulator.totalArea+=country.area;

        return accumulator;
    },{totalPopulation:0, totalArea:0});

    countriesTotalPopulationContainer.textContent = new Intl.NumberFormat("en", {notation: "compact", compactDisplay: "short", maximumFractionDigits: 2}).format(totalPopulation);

    countriesTotalAreaContainer.textContent = new Intl.NumberFormat("en", {notation: "compact", compactDisplay: "short", maximumFractionDigits: 1}).format(totalArea);

    countriesOverallPopDensity.textContent = (totalPopulation/totalArea).toFixed(2);
})()

//display and set country overlay function
 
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

    const {sumPopulation:populationRegionSum , sumArea:areaRegionSum} = countriesInfo.filter((value)=>value.region===region).reduce((accumulator, value)=>{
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

    latitudeContainer.textContent=((lat)=>lat>=0?`${lat.toFixed(2)}\u00B0 N`:`${(-1*lat).toFixed(2)}\u00B0 S`)(lat);

    longitudeContainer.textContent=((lng)=>lng>=0?`${lng.toFixed(2)}\u00B0 E`:`${(-1*lng).toFixed(2)}\u00B0 W`)(lng);

    currencyContainer.textContent=((currencies)=>{
      const [currencyKeys] = Object.keys(currencies);
      const {name, symbol} = currencies[currencyKeys];
      return `${symbol} ${name}`;
    })(currencies);
    
    const globalRank = countriesInfo.findIndex(value => value.cca2 === cca2);
    globalRankContainer.textContent = "#"+(globalRank+1);
    regionRankContainer.textContent = globalRank+1;

    const globalRankArea = countriesInfo.toSorted((a,b)=>b.area-a.area).findIndex(value => value.cca2 === cca2);
    regionRankAreaContainer.textContent = globalRankArea+1;

    const countrySVG = document.querySelector("#country-svg");
    countrySVG.replaceChildren();

    const countryPath = worldSVG.querySelector(`#${cca2.toUpperCase()}`);
    if (!countryPath) return; // guard

    const clonedPath = countryPath.cloneNode(true);
    clonedPath.removeAttribute("id");
    clonedPath.removeAttribute("class");
    clonedPath.setAttribute("fill", "#0093dcd4");

    countrySVG.appendChild(clonedPath);

    requestAnimationFrame(() => {
      const bbox = clonedPath.getBBox();
      countrySVG.setAttribute(
        "viewBox",
        `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`
      );
    });

    countryInfoOverlay.classList.remove("visibility-hidden");
    setTimeout(()=>{
      countryInfoOverlay.classList.add("fly-down");
    },100);
}


//country overlay flag card flip
const flagCard = document.querySelector(".flag-card")
const flagContainer = document.querySelector(".image-container");
const flagContainerCountryInfo = document.querySelector(".flag-info");

flagContainer.addEventListener("click", ()=>{
  flagCard.classList.remove("flip");
});

flagContainerCountryInfo.addEventListener("click", ()=>{
  flagCard.classList.add("flip")
});

//country overlay back button
const countryInfoOverlay = document.getElementById("country-info-overlay");
const countryOverlayBackButton = document.querySelector(".country-overlay-back-btn");

countryOverlayBackButton.addEventListener("click", ()=>{
  countryInfoOverlay.classList.remove("fly-down")
  countryInfoOverlay.classList.add("fly-up")
});

//dashboard table item show
const dashboardTableBody = document.querySelector(".dashboard-table-body");

function setDashboardTableInfo(countries){
    dashboardTableBody.replaceChildren();
    countries.forEach((country,index) => {
        const dashboardTableRow = document.createElement("tr");

        const rankFeild = document.createElement("td");
        rankFeild.textContent = index+1;

        const nameFeild = document.createElement("td");
        nameFeild.textContent = country.name.common;

        const cca2Feild = document.createElement("td");
        cca2Feild.textContent = country.cca2;

        const flagFeild = document.createElement("td");
        flagFeild.classList.add("table-flag-img-container");
        const flagImage = document.createElement("img");
        flagImage.setAttribute("src", country.flags.svg); 
        flagImage.setAttribute("alt", "N/A");
        flagImage.classList.add("table-flag-img")
        flagFeild.append(flagImage);

        const populationFeild = document.createElement("td");
        populationFeild.textContent = new Intl.NumberFormat("en", {notation: "compact", compactDisplay: "short", maximumFractionDigits: 2}).format(country.population);

        const areaFeild = document.createElement("td");
        areaFeild.textContent = new Intl.NumberFormat("en", {notation: "compact", compactDisplay: "short", maximumFractionDigits: 2}).format(country.area);

        const popDensityFeild = document.createElement("td");
        const density = country.population/country.area;
        popDensityFeild.textContent = density===undefined?0:density.toFixed(2);

        dashboardTableRow.append(flagFeild,rankFeild, nameFeild, cca2Feild, populationFeild, areaFeild, popDensityFeild);
        dashboardTableBody.append(dashboardTableRow);
    });
}

setDashboardTableInfo(countriesInfo);

//search bar for dashboard



//debounce fn
function debounce(fn, ms){
  let timer;
  return (...args)=>{
    clearTimeout(timer);
    timer = setTimeout(()=>fn(...args), ms);
  }
}

function renderSearchResultsDashboard(searchResults){
  dashboardTableBody.replaceChildren();

  if(searchResults.length===0){
    const noResults = document.createElement("tr");

    const noResultsRow = document.createElement("td");
    noResultsRow.textContent = "No Results Found......."
    noResultsRow.classList.add("no-results");
    noResultsRow.setAttribute("colspan", "7");

    noResults.append(noResultsRow);

    dashboardTableBody.append(noResults);
  }
  else{
    setDashboardTableInfo(searchResults);
  }  
}

let currentFocused = -1; //The element which is currently selected using keyboard navigation

function handleSearchDashboard(e){
    const query = e.target.value.trim().toLowerCase();

  const filteredCountries = countriesInfoFiltered.filter(country => (country.name.common.toLowerCase().includes(query) || country.cca2.toLowerCase().includes(query)))?.sort(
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

  renderSearchResultsDashboard(filteredCountries);
  currentFocused = -1;
}

const dashboardSearch = document.getElementById("dashboard-search");

dashboardSearch.addEventListener("input", debounce(handleSearchDashboard, 200));

dashboardSearch.addEventListener("blur", ()=>{
    if(currentFocused>=0){
        dashboardTableBody.children[currentFocused].classList.remove("focused");
        currentFocused=-1;
    }
});

dashboardSearch.addEventListener("keydown", (e)=>{
  if(e.key.toLowerCase()==="arrowdown"){
    e.preventDefault();
    console.log(dashboardTableBody.children);
    console.log(dashboardTableBody.children.length);
    
    if(currentFocused<dashboardTableBody.children.length){
      if(currentFocused>=0){
        dashboardTableBody.children[currentFocused].classList.remove("focused");
      }
      currentFocused++;
      dashboardTableBody.children[currentFocused].classList.add("focused");
      dashboardTableBody.children[currentFocused].scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });
    }
  }

  else if(e.key.toLowerCase()==="arrowup"){
    e.preventDefault();
    if(currentFocused>0){
      if(currentFocused>=0){
        dashboardTableBody.children[currentFocused].classList.remove("focused");
      }
      currentFocused--;
      dashboardTableBody.children[currentFocused].classList.add("focused");
      dashboardTableBody.children[currentFocused].scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });

    }
  }

  else if(e.key.toLowerCase()==="enter"){
    e.preventDefault();

    let currentFocusedElement = dashboardTableBody.children[currentFocused];
    const firstSearchResultCCA2 = currentFocusedElement.querySelector("td:nth-of-type(4)");

    const [selectedCountry] = countriesInfoSorted.filter(country=>country.cca2===firstSearchResultCCA2.textContent);

    displayAndSetCountryOverlay(selectedCountry);
    setTimeout(()=>{
      e.target.value="";
    },500);
  }
});

dashboardTableBody.addEventListener("mousedown", (e)=>{
  const item = e.target.closest(".dashboard-table-body tr");

  if(!item){
    return;
  }

  const cca2Para = item.querySelector("td:nth-of-type(4)");
  const selectedCountry = countriesInfoSorted.find(country => country.cca2 === cca2Para.textContent);
  displayAndSetCountryOverlay(selectedCountry);
  setTimeout(()=>{
      dashBoardSearch.value="";
    },500);
});

//Checks if the search container has passed viewport height or not

const searchFilterSort = document.querySelector(".search-filter-sort");
const theBeginning = document.querySelector(".main-heading");
const jumpToBottomButton = document.querySelector(".jump-to-bottom");
const jumpToSearchButton = document.querySelector(".jump-to-search");
const jumpToStartButton = document.querySelector(".jump-to-start");


jumpToBottomButton.addEventListener("click", ()=>{
    dashboardTableBody.children[dashboardTableBody.children.length-1].scrollIntoView({
        block: "end",
        behavior: "smooth"
    })
});

jumpToSearchButton.addEventListener("click", ()=>{
    searchFilterSort.scrollIntoView({
        block: "start",
        behavior: "smooth"
    })
})

jumpToStartButton.addEventListener("click", ()=>{
    theBeginning.scrollIntoView({
        block: "start",
        behavior: "smooth"
    })
})


//filter and sorting

//filter

const sortState = {
  sortOptions : "population",
  sortOrder : "desc"
};

const filterContainer = document.querySelector(".filter");
const filterOptions = document.querySelector("#region-options");
const filterChevron = document.querySelector("#region-select i");

const filterSelectedPara = document.querySelector("#region-select p");
const filterOptionsContainer = document.querySelector(".region-options-container");

filterContainer.addEventListener("focus", ()=>{
  currentFocused=0;
  filterOptionsContainer.children[currentFocused].classList.add("focused");
  filterOptions.classList.remove("display-none");
  filterChevron.classList.add("rotate");
});

filterContainer.addEventListener("blur", ()=>{
  filterOptions.classList.add("display-none");
  filterChevron.classList.remove("rotate");
  if(currentFocused>=0){
        filterOptionsContainer.children[currentFocused].classList.remove("focused");
        currentFocused=-1;
    }
})

filterOptionsContainer.addEventListener("click", (e)=>{
  const item = e.target.closest(".region-options-container div");

  const filterOptionsPara = item.querySelector("p");
  const filterOptionsParaText = filterOptionsPara.textContent;

  filterSelectedPara.textContent = filterOptionsParaText;
  if(filterOptionsParaText.toLowerCase()==="all regions"){
    countriesInfoFiltered = countriesInfo;
    setDashboardTableInfo(countriesInfo);
  }

  else{
    const filteredCountries = countriesInfo.filter(country=>country.region.toLowerCase()===filterOptionsParaText.toLowerCase()).sort((a,b)=>{
      if(sortState.sortOptions==="none"){
        return a.name.common.localeCompare(b.name.common);
      }

      else if(sortState.sortOptions==="population"){
        return a.population-b.population;
      }

      else if(sortState.sortOptions==="area"){
        return a.area-b.area;
      }

      else if(sortState.sortOptions==="density"){
        const popA = a.population/a.area;
        const popB = b.population/b.area;

        return popB-popA;
      }
    });

    console.log(filteredCountries);
    if(sortState.sortOrder==="asc"){
      countriesInfoFiltered = filteredCountries;
      setDashboardTableInfo(filteredCountries);
    }
    else{
      countriesInfoFiltered = filteredCountries.toReversed();
      setDashboardTableInfo(countriesInfoFiltered);
    }
  }
  currentFocused=-1
})

filterContainer.addEventListener("keydown", (e)=>{
  if(e.key.toLowerCase()==="arrowdown"){
    e.preventDefault();
    console.log(filterOptionsContainer.children);
    console.log(filterOptionsContainer.children.length);
    
    if(currentFocused<filterOptionsContainer.children.length-1){
      if(currentFocused>=0){
        filterOptionsContainer.children[currentFocused].classList.remove("focused");
      }
      currentFocused++;
      filterOptionsContainer.children[currentFocused].classList.add("focused");
      filterOptionsContainer.children[currentFocused].scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });
    }
  }

  else if(e.key.toLowerCase()==="arrowup"){
    e.preventDefault();
    if(currentFocused>0){
      if(currentFocused>=0){
        filterOptionsContainer.children[currentFocused].classList.remove("focused");
      }
      currentFocused--;
      filterOptionsContainer.children[currentFocused].classList.add("focused");
      filterOptionsContainer.children[currentFocused].scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });

    }
  }

  else if(e.key.toLowerCase()==="enter"){
    e.preventDefault();

    let currentFocusedElement = filterOptionsContainer.children[currentFocused];
    const firstSearchResult = currentFocusedElement.querySelector("p").textContent;

    filterSelectedPara.textContent = firstSearchResult;
    if(firstSearchResult.toLowerCase()==="all regions"){
      countriesInfoFiltered = countriesInfo;
      setDashboardTableInfo(countriesInfo);
    }

    else{
      const filteredCountries = countriesInfoSortedInput.filter(country=>country.region.toLowerCase()===firstSearchResult.toLowerCase());
      console.log(filteredCountries);
      countriesInfoFiltered = filteredCountries;
      setDashboardTableInfo(filteredCountries);
    }
  }
});

let sortOrder = "asc";
const sortOrderButton = document.getElementById("sort-order");
const sortOrderButtonIcon = document.querySelector("#sort-order i")

sortOrderButton.addEventListener("mousedown", ()=>{
  if(sortOrder==="asc"){
    sortOrder="desc";
    sortState.sortOrder="desc";
    sortOrderButtonIcon.classList.add("rotate");
  }

  else{
    sortOrder="asc";
    sortState.sortOrder="asc";
    sortOrderButtonIcon.classList.remove("rotate");
  }
  countriesInfoSortedInput = countriesInfoSortedInput.toReversed();
  setDashboardTableInfo(countriesInfoSortedInput);
})

const sortContainer = document.querySelector(".sort-options");
const sortOptions = document.querySelector("#sort-feilds");
const sortChevron = document.querySelector("#sort-select i");

const sortSelectedPara = document.querySelector("#sort-select p");
const sortOptionsContainer = document.querySelector(".sort-feilds-container");

sortContainer.addEventListener("focus", ()=>{
  currentFocused=0;
  sortOptionsContainer.children[currentFocused].classList.add("focused");
  sortOptions.classList.remove("display-none");
  sortChevron.classList.add("rotate");
});

sortContainer.addEventListener("blur", ()=>{
  sortOptions.classList.add("display-none");
  sortChevron.classList.remove("rotate");
  if(currentFocused>=0){
        sortOptionsContainer.children[currentFocused].classList.remove("focused");
        currentFocused=-1;
    }
})

sortOptionsContainer.addEventListener("click", (e)=>{
  const item = e.target.closest(".sort-feilds-container div");

  const sortOptionsPara = item.querySelector("p");
  const sortOptionsParaText = sortOptionsPara.textContent;

  sortSelectedPara.textContent = sortOptionsParaText;
  if(sortOptionsParaText.toLowerCase()==="none"){
    sortState.sortOptions="none";
    countriesInfoSortedInput = countriesInfoFiltered.toSorted((a,b)=>a.name.common.localeCompare(b.name.common));
    setDashboardTableInfo(countriesInfoSortedInput);
  }

  else if(sortOptionsParaText.toLowerCase()==="population"){
    sortState.sortOptions="population";
    countriesInfoSortedInput = countriesInfoFiltered.toSorted((a,b)=>a.population-b.population);
    setDashboardTableInfo(countriesInfoSortedInput);
  }

  else if(sortOptionsParaText.toLowerCase()==="area"){
    sortState.sortOptions="area";
    countriesInfoSortedInput = countriesInfoFiltered.toSorted((a,b)=>a.area-b.area);
    setDashboardTableInfo(countriesInfoSortedInput);
  }

  else if(sortOptionsParaText.toLowerCase()==="density"){
    sortState.sortOptions="density";
    countriesInfoSortedInput = countriesInfoFiltered.toSorted((a,b)=>{
      const populationA = a.population/a.area;
      const populationB = b.population/b.area;

      return populationA-populationB
    });
    setDashboardTableInfo(countriesInfoSortedInput);
  }

  currentFocused=-1
})

sortContainer.addEventListener("keydown", (e)=>{
  if(e.key.toLowerCase()==="arrowdown"){
    e.preventDefault();
    console.log(sortOptionsContainer.children);
    console.log(sortOptionsContainer.children.length);
    
    if(currentFocused<sortOptionsContainer.children.length-1){
      if(currentFocused>=0){
        sortOptionsContainer.children[currentFocused].classList.remove("focused");
      }
      currentFocused++;
      sortOptionsContainer.children[currentFocused].classList.add("focused");
      sortOptionsContainer.children[currentFocused].scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });
    }
  }

  else if(e.key.toLowerCase()==="arrowup"){
    e.preventDefault();
    if(currentFocused>0){
      if(currentFocused>=0){
        sortOptionsContainer.children[currentFocused].classList.remove("focused");
      }
      currentFocused--;
      sortOptionsContainer.children[currentFocused].classList.add("focused");
      sortOptionsContainer.children[currentFocused].scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });

    }
  }

  else if(e.key.toLowerCase()==="enter"){
    e.preventDefault();

    let currentFocusedElement = sortOptionsContainer.children[currentFocused];
    const firstSearchResult = currentFocusedElement.querySelector("p").textContent;

    sortSelectedPara.textContent = firstSearchResult;

    if(firstSearchResult.toLowerCase()==="none"){
    sortState.sortOptions="none";
    countriesInfoSortedInput = countriesInfoFiltered.toSorted((a,b)=>a.name.common.localeCompare(b.name.common));
    setDashboardTableInfo(countriesInfoSortedInput);
  }

  else if(firstSearchResult.toLowerCase()==="population"){
    sortState.sortOptions="population";
    countriesInfoSortedInput = countriesInfoFiltered.toSorted((a,b)=>a.population-b.population);
    setDashboardTableInfo(countriesInfoSortedInput);
  }

  else if(firstSearchResult.toLowerCase()==="area"){
    sortState.sortOptions="area";
    countriesInfoSortedInput = countriesInfoFiltered.toSorted((a,b)=>a.area-b.area);
    setDashboardTableInfo(countriesInfoSortedInput);
  }

  else if(firstSearchResult.toLowerCase()==="density"){
    sortState.sortOptions="density";
    countriesInfoSortedInput = countriesInfoFiltered.toSorted((a,b)=>{
      const populationA = a.population/a.area;
      const populationB = b.population/b.area;

      return populationA-populationB
    });
    setDashboardTableInfo(countriesInfoSortedInput);
  }
    
  }
});





