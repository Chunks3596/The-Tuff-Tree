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
	num: "0.5",
	name: "Energy and Magma expansion",
}

let changelog = `<h1>Changelog:</h1><br>
	<h3>v0.5</h3><br>
		- Expanded Tuff milestones through 100 resets and added Aura and Fire milestone rewards.<br>
		- Added Fire buyable automation, controlled from the Automations tab.<br>
		- Added the Dark Ember and Tuffless trials, with permanent point and Tuff gain rewards.<br>
		- Added achievement rewards for major Tuff, Fire, trial, and Magma milestones.<br>
		- Added the Magma layer, unlocked from Fire points, with milestones and upgrades.<br>
		- Added Energy, unlocked by reaching 1.00e16 Tuff and Aura points, with passive generation and milestones.<br>
		- Added 15 Energy upgrades for point, layer, and cross-resource bonuses.<br>
		- Added Fire upgrades including Ember Infusion, Infernal Fuel, and Ashen Insight.<br>
		- Refreshed game visuals, including animated Fire and molten Magma nodes.<br>
		- Expanded admin controls for Fire, Magma, and Energy resources, unlocks, and upgrades.<br>
	<h3>v0.4</h3><br>
		- Reworked Fire into a permanent node unlocked at 1.00e16 Tuff points, with a Fire point clicker and 1-second cooldown.<br>
		- Added repeatable Fire Strength, Fuel, and Fire Speed buyables.<br>
		- Added Automatic Fire for 100,000 Fire points.<br>
		- Expanded the admin panel with Fire point editing and a Fire node unlock control.<br>
	<h3>v0.3</h3><br>
		- Added the Fire layer, unlocked at 1e16 Tuff points.<br>
		- Added an Achievements tab with progression achievements, including visible locked achievements.<br>
		- Added an Automations tab with toggles for automatic upgrades and Prestige resets.<br>
		- Added colored connections between the Prestige, Tuff, Aura, and Fire layers.<br>
	<h3>v0.2</h3><br>
		- Added the Aura layer and expanded Tuff and Aura upgrades.<br>
		- Added three Prestige upgrades.<br>
		- Added Milestones subtabs for Tuff and Aura.<br>
		- Added a password-gated admin panel in Settings for resource editing, resets, and upgrade unlocking.<br>
		- Increased the Tuff reset requirement from 10,000 to 100,000 points.<br>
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
	let auraTrial = inChallenge('f', 11)
	let tuffTrial = inChallenge('f', 12)
	if (hasUpgrade('p', 16)) gain = gain.add(1)
	if (!auraTrial && hasUpgrade('a', 34)) gain = gain.add(1)
	if (hasMilestone('t', 2)) gain = gain.add(1)
	if (hasMilestone('t', 4)) gain = gain.add(1)
	if (!auraTrial && hasMilestone('a', 2)) gain = gain.add(1)
	if (hasMilestone('en', 1)) gain = gain.add(1)
	if (hasUpgrade('en', 23)) gain = gain.add(1)
	if (hasUpgrade('p', 11)) gain = gain.times(2)
	if (hasUpgrade('p', 12)) gain = gain.times(upgradeEffect('p', 12))
	gain = gain.times(gainMult())
	if (hasUpgrade('p', 14)) gain = gain.times(2)
	if (hasUpgrade('p', 17)) gain = gain.times(2)
	if (hasUpgrade('p', 15)) gain = gain.pow(1.1)
	if (hasUpgrade('p', 19)) gain = gain.pow(1.05)
	if (!tuffTrial && hasUpgrade('t', 21)) gain = gain.times(upgradeEffect('t', 21))
	if (!tuffTrial && hasUpgrade('t', 23)) gain = gain.times(upgradeEffect('t', 23))
	if (!tuffTrial && hasUpgrade('t', 24)) gain = gain.times(upgradeEffect('t', 24))
	if (hasMilestone('t', 6)) gain = gain.times(2)
	if (!auraTrial) {
		if (hasUpgrade('a', 31)) gain = gain.times(2)
		if (hasUpgrade('a', 32)) gain = gain.times(2)
		if (hasMilestone('a', 1)) gain = gain.times(2)
		if (hasUpgrade('a', 33)) gain = gain.times(upgradeEffect('a', 33))
		if (hasUpgrade('a', 35)) gain = gain.times(upgradeEffect('a', 35))
	}
	if (hasMilestone('f', 3)) gain = gain.times(2)
	if (hasMilestone('e', 2)) gain = gain.times(2)
	if (hasMilestone('en', 2)) gain = gain.times(2)
	if (hasUpgrade('en', 12)) gain = gain.times(2)
	if (hasUpgrade('en', 15)) gain = gain.times(upgradeEffect('en', 15))
	if (hasUpgrade('en', 22)) gain = gain.times(upgradeEffect('en', 22))
	if (hasUpgrade('en', 26)) gain = gain.times(2)
	if (hasUpgrade('e', 62)) gain = gain.times(2)
	if (hasUpgrade('f', 14)) gain = gain.times(upgradeEffect('f', 14))
	if (challengeCompletions('f', 11) > 0) gain = gain.times(1.5)
	if (hasAchievement('ach', 24)) gain = gain.times(1.25)
	if (hasAchievement('ach', 25)) gain = gain.times(1.25)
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
	automationToggles: {
		prestigeUpgrades: true,
		tuffUpgrades: true,
		prestigeResets: true,
		fireBuyables: true,
	},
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