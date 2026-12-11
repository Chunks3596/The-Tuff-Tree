addLayer("p", {
    name: "prestige", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "P", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#f80707",
    requires: new Decimal(10), // Can be a function that takes requirement increases into account
    resource: "prestige points", // Name of prestige currency
    baseResource: "points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },  
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "p", description: "P: Reset for prestige points", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    upgrades: {
        11: {
            title: "Prestige ahh first upgrade",
            description: "Double your point gain.",
            cost: new Decimal(1),
        },
        12: {
            title: "Points boost.",
            description: "Prestige Points boost Points",
            cost: new Decimal(2),
            effect() {
                return player[this.layer].points.add(1).pow(0.5)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        13: {
            title: "Prestige points boost.",
            description: "Points boost Prestige Points",
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
            cost: new Decimal(5),
            effect() {
                return player.points.add(1).pow(0.15)
            },
        },
        14: {
            title: "Double point gain.",
            description: "Double your point gain.",
            cost: new Decimal(7),
        },
        15: {
            title: "Exponents",
            description: "Increase points gain by the power of 1.1",
            cost: new Decimal(15),
        },
        16: {
            title: "More Points",
            description: "Increase base point gain by +1.",
            cost: new Decimal(30),
        },
    },
    layerShown(){return true}
})


addLayer("t", {
    name: "tuff", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "T", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#f8a407",
    requires: new Decimal(10000), // Can be a function that takes requirement increases into account
    resource: "tuff points", // Name of prestige currency
    baseResource: "Points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        if (hasUpgrade("t", 22)) mult = mult.times(2)
        if (hasUpgrade("t", 25)) mult = mult.times(upgradeEffect("t", 25))
        return mult
    },  
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    onPrestige() {
        player.tuffResets++
    },
    row: 1, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "t", description: "T: Reset for tuff points", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    upgrades: {
        21: {
            title: "Faster",
            description: "Starts at 1x and doubles point gain for every Tuff reset, up to 512x.",
            cost: new Decimal(1),
            effect() {
                return Decimal.pow(2, Math.min(player.tuffResets, 9))
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        22: {
            title: "Tuffier",
            description: "Double the amount of Tuff points gained.",
            cost: new Decimal(2),
        },
        23: {
            title: "Tuff Power",
            description: "Double point gain.",
            cost: new Decimal(3),
            effect() {
                return new Decimal(2)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        24: {
            title: "Tuff Knowledge",
            description: "Tuff points boost point gain.",
            cost: new Decimal(5),
            effect() {
                return player.t.points.add(1).pow(0.25)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        25: {
            title: "Tuff Momentum",
            description: "Tuff points boost Tuff point gain.",
            cost: new Decimal(10),
            effect() {
                return player.t.points.add(1).pow(0.5)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
    },
    layerShown(){return true}
})
