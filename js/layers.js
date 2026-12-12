addLayer("p", {
    name: "prestige", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "P", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    branches: [["t", "#f8a407", 4], ["a", "#0bec43", 4]],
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
        if (hasUpgrade("a", 37)) mult = mult.times(2)
        if (hasUpgrade("p", 18)) mult = mult.times(2)
        return mult
    },  
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    autoUpgrade() {
        return hasUpgrade("t", 26) && player.automationToggles.prestigeUpgrades
    },
    autoPrestige() {
        return hasUpgrade("t", 29) && player.automationToggles.prestigeResets
    },
    resetsNothing() {
        return hasUpgrade("t", 27)
    },
    doReset(resettingLayer) {
        if (resettingLayer === "t" && hasMilestone("t", 0)) return
        if (tmp[resettingLayer].row > tmp.p.row) layerDataReset("p")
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
        17: {
            title: "Prestige Drive",
            description: "Double point gain.",
            cost: new Decimal(50),
        },
        18: {
            title: "Prestige Mastery",
            description: "Double Prestige point gain.",
            cost: new Decimal(100),
        },
        19: {
            title: "Prestige Ascension",
            description: "Raise point gain to the power of 1.05.",
            cost: new Decimal(250),
        },
    },
    layerShown(){return true}
})


addLayer("t", {
    name: "tuff", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "T", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    branches: [["f", "#ff4500", 4]],
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#f8a407",
    requires: new Decimal(100000), // Can be a function that takes requirement increases into account
    resource: "tuff points", // Name of prestige currency
    baseResource: "Points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        if (hasUpgrade("t", 22)) mult = mult.times(2)
        if (hasUpgrade("t", 25)) mult = mult.times(upgradeEffect("t", 25))
        if (hasUpgrade("t", 28)) mult = mult.times(upgradeEffect("t", 28))
        return mult
    },  
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    autoUpgrade() {
        return hasUpgrade("a", 38) && player.automationToggles.tuffUpgrades
    },
    resetsNothing() {
        return hasMilestone("t", 0)
    },
    onPrestige() {
        player.tuffResets++
    },
    milestones: {
        0: {
            requirementDescription: "Reach 10 Tuff resets",
            done() {
                return player.tuffResets >= 10
            },
            effectDescription: "Tuff resets no longer reset points or the Prestige layer.",
        },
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
                return player.t.points.add(1).pow(0.2)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        26: {
            title: "Prestige Automation",
            description: "Automatically buy affordable Prestige upgrades.",
            cost: new Decimal(25),
        },
        27: {
            title: "Safe Prestige",
            description: "Prestige resets no longer reset anything.",
            cost: new Decimal(5000),
        },
        28: {
            title: "Aura Resonance",
            description: "Aura points boost Tuff point gain.",
            cost: new Decimal(10000),
            effect() {
                return player.a.points.add(1).pow(0.2)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        29: {
            title: "Prestige Autoreset",
            description: "Automatically perform Prestige resets whenever available.",
            cost: new Decimal(20000),
        },
    },
    tabFormat: {
        "main tab": {
            content: ["main-display", "prestige-button", "resource-display", "upgrades"],
        },
        milestones: {
            content: ["milestones"],
        },
    },
    layerShown(){return true}
})


addLayer("a", {
    name: "aura",
    symbol: "A",
    position: 1,
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
    }},
    color: "#0bec43",
    requires: new Decimal(10000),
    resource: "aura points",
    baseResource: "Points",
    baseAmount() {return player.points},
    type: "normal",
    exponent: 0.5,
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade("a", 36)) mult = mult.times(upgradeEffect("a", 36))
        return mult
    },
    row: 1,
    hotkeys: [
        {key: "a", description: "A: Reset for aura points", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    upgrades: {
        31: {
            title: "Radiance",
            description: "Double point gain.",
            cost: new Decimal(1),
        },
        32: {
            title: "Bright Spark",
            description: "Double point gain.",
            cost: new Decimal(2),
        },
        33: {
            title: "Aura Mastery",
            description: "Aura points boost point gain.",
            cost: new Decimal(5),
            effect() {
                return player.a.points.add(1).pow(0.25)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        34: {
            title: "Steady Light",
            description: "Increase base point gain by +1.",
            cost: new Decimal(10),
        },
        35: {
            title: "Prestige Harmony",
            description: "Prestige points boost point gain.",
            cost: new Decimal(25),
            effect() {
                return player.p.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        36: {
            title: "Tuff Harmony",
            description: "Tuff points boost Aura point gain.",
            cost: new Decimal(50),
            effect() {
                return player.t.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        37: {
            title: "Prestige Surge",
            description: "Double Prestige point gain.",
            cost: new Decimal(100),
        },
        38: {
            title: "Tuff Automation",
            description: "Automatically buy affordable Tuff upgrades.",
            cost: new Decimal(250),
        },
    },
    tabFormat: {
        "main tab": {
            content: ["main-display", "prestige-button", "resource-display", "upgrades"],
        },
        milestones: {
            content: ["milestones"],
        },
    },
    layerShown(){return true}
})


addLayer("f", {
    name: "fire",
    symbol: "F",
    position: 0,
    startData() { return {
        unlocked: false,
        unlockedByTuff: false,
        points: new Decimal(0),
        lastFireClick: 0,
    }},
    color: "#ff4500",
    requires: new Decimal("1e16"),
    baseResource: "tuff points",
    baseAmount() {return player.t.points},
    resource: "fire points",
    type: "none",
    row: 2,
    tabFormat: ["main-display", "clickables", "buyables", "upgrades"],
    clickables: {
        11: {
            title: "Gather Fire",
            display() {
                let gain = new Decimal(1).add(buyableEffect("f", 11)).times(buyableEffect("f", 12))
                return "+" + formatWhole(gain) + " Fire points"
            },
            canClick() {
                return Date.now() - player.f.lastFireClick >= buyableEffect("f", 13).toNumber()
            },
            onClick() {
                let gain = new Decimal(1).add(buyableEffect("f", 11)).times(buyableEffect("f", 12))
                player.f.points = player.f.points.add(gain)
                player.f.lastFireClick = Date.now()
            },
        },
    },
    buyables: {
        11: {
            title: "Fire Strength",
            cost(x) {
                return new Decimal(10).times(new Decimal(2).pow(x))
            },
            canAfford() {
                return player[this.layer].points.gte(this.cost())
            },
            effect(x) {
                return x
            },
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>+" + formatWhole(buyableEffect(this.layer, this.id)) + " base Fire gain per click"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Fire points"
            },
            buy() {
                player.f.points = player.f.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
        12: {
            title: "Fuel",
            cost(x) {
                return new Decimal(25).times(new Decimal(2.5).pow(x))
            },
            canAfford() {
                return player[this.layer].points.gte(this.cost())
            },
            effect(x) {
                return new Decimal(2).pow(x)
            },
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Fire point multiplier: " + format(buyableEffect(this.layer, this.id)) + "x"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Fire points"
            },
            buy() {
                player.f.points = player.f.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
        13: {
            title: "Fire Speed",
            cost(x) {
                return new Decimal(50).times(new Decimal(3).pow(x))
            },
            canAfford() {
                return player[this.layer].points.gte(this.cost())
            },
            effect(x) {
                return new Decimal(Math.max(100, 1000 * Math.pow(0.9, x.toNumber())))
            },
            purchaseLimit: new Decimal(22),
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Click cooldown: " + format(buyableEffect(this.layer, this.id).div(1000)) + "s"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Fire points"
            },
            buy() {
                player.f.points = player.f.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
    },
    upgrades: {
        11: {
            title: "Automatic Fire",
            description: "Automatically click Gather Fire whenever it is ready.",
            cost: new Decimal(100000),
        },
    },
    update() {
        if (!player.f.unlockedByTuff && player.t.points.gte(new Decimal("1e16"))) {
            player.f.unlockedByTuff = true
            player.f.unlocked = true
            needCanvasUpdate = true
        }
        if (hasUpgrade("f", 11) && tmp.f.clickables[11].canClick) clickClickable("f", 11)
    },
    layerShown(){return player.f.unlockedByTuff}
})


addLayer("ach", {
    name: "Achievements",
    symbol: "★",
    position: 0,
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
    }},
    color: "#f8e407",
    type: "none",
    row: "side",
    tooltip() { return "Achievements" },
    tabFormat: ["achievements"],
    showLockedAchievements: true,
    achievements: {
        11: {
            name: "First of Many",
            done() { return player.points.gte(100) },
            tooltip: "Reach 100 points.",
        },
        12: {
            name: "Prestigious",
            done() { return hasUpgrade("p", 11) },
            tooltip: "Buy your first Prestige upgrade.",
        },
        13: {
            name: "Tuff Start",
            done() { return player.t.points.gte(1) },
            tooltip: "Gain your first Tuff point.",
        },
        14: {
            name: "A Little Aura",
            done() { return player.a.points.gte(1) },
            tooltip: "Gain your first Aura point.",
        },
        15: {
            name: "Into the Fire",
            done() { return player.f.unlockedByTuff },
            tooltip: "Unlock Fire by reaching 1.00e16 Tuff points.",
        },
        16: {
            name: "Tuff Veteran",
            done() { return player.tuffResets >= 10 },
            tooltip: "Complete 10 Tuff resets.",
        },
        17: {
            name: "Prestige Ascension",
            done() { return hasUpgrade("p", 19) },
            tooltip: "Buy Prestige Ascension.",
        },
        18: {
            name: "Automation",
            done() { return hasUpgrade("t", 26) },
            tooltip: "Unlock Prestige upgrade automation.",
        },
    },
    layerShown(){return true}
})


addLayer("automation-tab", {
    name: "Automations",
    symbol: "⚙",
    position: 1,
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
    }},
    color: "#78b7e8",
    type: "none",
    row: "side",
    tooltip() { return "Automations" },
    tabFormat: ["automation-controls"],
    layerShown(){return true}
})