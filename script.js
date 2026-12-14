const imgPath = "img/exports/";
const objectNameList = ["ghost","mouse","chair","book","bottle"];
const probabilityOfGoodObject = 0.3;

const audioTick = new Audio("audio/tick.mp3");


const htmlImages = document.querySelectorAll("img");
const tapToPlay = document.querySelector(".tap-to-play");
const scoreButtons = document.querySelectorAll(".score");

let canChange = true;
let firstClic = true;


//events pour gerer les clics sur les carres de score
scoreButtons.forEach((button) => {
    let score = 0;
    let pressTimer;
    let held = false; //est ce que le clic a ete maintenu ?

    //On lance un timeout qui decrement au bout de Xms
    button.addEventListener("pointerdown", () => {
        held = false;
        pressTimer = setTimeout(() => {
            score -= 1;
            button.textContent = score;
            held = true;
        }, 500);
    });

    //On ne decrement pas si le clic remonte ou est annulé !
    const cancelPress = () => clearTimeout(pressTimer);
    button.addEventListener("pointerup", cancelPress);
    button.addEventListener("pointercancel", cancelPress);

    //clic = increment sauf si maintenu
    button.addEventListener("click", (event) => {
        event.stopPropagation();
        if (held) {
            held = false;
            return;
        }

        score += 1;
        button.textContent = score;
    });
});

function hideImages() {
    htmlImages.forEach((image) => {
        image.style.visibility = "hidden";
    });
}

function showButton() {
    scoreButtons.forEach((image) => {
        image.style.visibility = "visible";
    });
}

function showImages() {
    htmlImages.forEach((image) => {
        image.style.visibility = "visible";
    });
}

function randomizeImagePositions() {
    const pageWidth = document.documentElement.clientWidth;
    const pageHeight = document.documentElement.clientHeight;

    htmlImages.forEach((image) => {
        const width = image.clientWidth;
        const height = image.clientHeight;
        const rotation = Math.random() * 360;
        const left = `${Math.random() * Math.max(0, pageWidth - width)}px`;
        const top = `${Math.random() * Math.max(0, pageHeight - height)}px`;

        image.style.left = left;
        image.style.top = top;
        image.style.transform = `rotate(${rotation}deg)`;
    });
}

// Remove and return a random element from tab parameter
function getRandomInTab(tab) {
    const element = tab[Math.floor(Math.random() * tab.length)];
    const id = tab.indexOf(element);
    if (id !== -1) tab.splice(id, 1);
    return element;
}

function playTheTick() {
    audioTick.currentTime = 0;

    const playPromise = audioTick.play();
    if (playPromise !== undefined) {
        playPromise.catch((error) => {
            console.error("Unable to play tick audio:", error);
        });
    }
}

function firstClicHandle(){
    tapToPlay.remove();
    showButton();
    firstClic = false;
}

function refreshImages(){
    if (!canChange)
        return;

    if (firstClic == true){
        firstClicHandle()
    }
    
    canChange = false;

    hideImages();

    let indices = [0,1,2,3,4];

    //First, select a false couple
    let falseShapeId = getRandomInTab(indices);
    let falseColorId = getRandomInTab(indices);
    const falseFilename1 = `${imgPath}${objectNameList[falseShapeId]}${falseColorId}.png`;

    //Select the second couple, two cases
    let secondShapeId = getRandomInTab(indices);
    let secondColorId = -1;
    if (Math.random() < probabilityOfGoodObject){
        //Good Object
        secondColorId = secondShapeId;
    }else{
        //Second false object
        secondColorId = getRandomInTab(indices);
    }
    const falseFilename2 = `${imgPath}${objectNameList[secondShapeId]}${secondColorId}.png`;

    //Randomize front/back placement
    if (Math.random() < 0.5){
        htmlImages[0].src = falseFilename1;
        htmlImages[1].src = falseFilename2;
    }else{
        htmlImages[0].src = falseFilename2;
        htmlImages[1].src = falseFilename1;
    }

    console.log(`Quick, grab the ${(indices.length==1) ? objectNameList[indices[0]] : objectNameList[secondShapeId]} !`);

    randomizeImagePositions();

    playTheTick()
    setTimeout(playTheTick,300);
    setTimeout(playTheTick,600);
    setTimeout(showImages,650); //tick sound is 100ms long
    setTimeout(() => {canChange = true},650); //tick sound is 100ms long

    //console.log(`${falseFilename1} ${falseFilename2} ${indices}`);
}


document.addEventListener("click", refreshImages);
document.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
        refreshImages();
    }
});
