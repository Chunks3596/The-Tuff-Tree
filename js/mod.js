let modInfo = {
	name: "The Tuff Tree",
	author: "Chunks3596",
	pointsName: "points",
	modFiles: ["layers.js", "tree.js"],

	discordName: "",
	discordLink: "",
	initialStartPoints: new Decimal (10), // Used for hard resets and new players
	offlineLimit: 1,  // In hours
}

// Set your version in num and name
let VERSION = {
	num: "0.1",
	name: "Prestige and Tuff upgrades",
}

let changelog = `<h1>Changelog:</h1><br>
	<h3>v0.1</h3><br>
		- Added new Prestige upgrades.<br>
		- Added the Tuff layer and new Tuff upgrades.
`
		
let winText = `Congratulations! You have reached the end and beaten this game, but for now...`

// If you add new functions anywhere inside of a layer, and those functions have an effect when called, add them here.
// (The ones here are examples, all official functions are already taken care of)
var doNotCallTheseFunctionsEveryTick = ["blowUpEverything"]

function getStartPoints(){
    return new Decimal(modInfo.initialStartPoints)
}

// Determines if it should show points/sec
function canGenPoints(){
	return true
}

// Calculate points/sec!
function getPointGen() {
	if(!canGenPoints())
		return new Decimal(0)

	let gain = new Decimal(1)
	if (hasUpgrade('p', 16)) gain = gain.add(1)
	if (hasUpgrade('p', 11)) gain = gain.times(2)
	if (hasUpgrade('p', 12)) gain = gain.times(upgradeEffect('p', 12))
	gain = gain.times(gainMult())
	if (hasUpgrade('p', 14)) gain = gain.times(2)
	if (hasUpgrade('p', 15)) gain = gain.pow(1.1)
	if (hasUpgrade('t', 21)) gain = gain.times(upgradeEffect('t', 21))
	if (hasUpgrade('t', 23)) gain = gain.times(upgradeEffect('t', 23))
	if (hasUpgrade('t', 24)) gain = gain.times(upgradeEffect('t', 24))
	return gain
}

function gainMult() {
	let mult = new Decimal(1)
	if (hasUpgrade('p', 13)) mult = mult.times(upgradeEffect('p', 13))
	return mult
}

// You can add non-layer related variables that should to into "player" and be saved here, along with default values
function addedPlayerData() { return {
	tuffResets: 0,
}}

// Display extra things at the top of the page
var displayThings = [
]

// Determines when the game "ends"
function isEndgame() {
	return player.points.gte(new Decimal("e280000000"))
}



// Less important things beyond this point!

// Style for the background, can be a function
var backgroundStyle = {

}

// You can change this if you have things that can be messed up by long tick lengths
function maxTickLength() {
	return(3600) // Default is 1 hour which is just arbitrarily large
}

// Use this if you need to undo inflation from an older version. If the version is older than the version that fixed the issue,
// you can cap their current resources with this.
function fixOldSave(oldVersion){
}