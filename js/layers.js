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
    branches: [["f", "#ff4500", 4], ["en", "#31cfff", 4]],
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
        let mult = new Decimal(1)
        if (hasMilestone("t", 1)) mult = mult.times(2)
        if (hasMilestone("t", 3)) mult = mult.times(2)
        if (hasMilestone("t", 5)) mult = mult.times(2)
        if (challengeCompletions("f", 12) > 0) mult = mult.times(1.5)
        if (hasUpgrade("t", 22)) mult = mult.times(2)
        if (hasUpgrade("t", 25)) mult = mult.times(upgradeEffect("t", 25))
        if (hasUpgrade("t", 28)) mult = mult.times(upgradeEffect("t", 28))
        if (hasUpgrade("en", 13)) mult = mult.times(upgradeEffect("en", 13))
        if (hasUpgrade("en", 17)) mult = mult.times(2)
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
        1: {
            requirementDescription: "Reach 1 Tuff reset",
            done() {
                return player.tuffResets >= 1
            },
            effectDescription: "Double Tuff point gain.",
        },
        2: {
            requirementDescription: "Reach 3 Tuff resets",
            done() {
                return player.tuffResets >= 3
            },
            effectDescription: "Increase base point gain by +1.",
        },
        3: {
            requirementDescription: "Reach 5 Tuff resets",
            done() {
                return player.tuffResets >= 5
            },
            effectDescription: "Double Tuff point gain again.",
        },
        4: {
            requirementDescription: "Reach 20 Tuff resets",
            done() {
                return player.tuffResets >= 20
            },
            effectDescription: "Increase base point gain by +1.",
        },
        5: {
            requirementDescription: "Reach 50 Tuff resets",
            done() {
                return player.tuffResets >= 50
            },
            effectDescription: "Double Tuff point gain again.",
        },
        6: {
            requirementDescription: "Reach 100 Tuff resets",
            done() {
                return player.tuffResets >= 100
            },
            effectDescription: "Double point gain.",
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
            content: [["milestones", [1, 2, 3, 0, 4, 5, 6]]],
        },
    },
    layerShown(){return true}
})


addLayer("a", {
    name: "aura",
    symbol: "A",
    position: 1,
    branches: [["en", "#31cfff", 4]],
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
        if (hasMilestone("a", 0)) mult = mult.times(2)
        if (hasMilestone("a", 3)) mult = mult.times(2)
        if (hasUpgrade("a", 36)) mult = mult.times(upgradeEffect("a", 36))
        if (hasUpgrade("en", 14)) mult = mult.times(2)
        if (hasUpgrade("en", 19)) mult = mult.times(upgradeEffect("en", 19))
        return mult
    },
    milestones: {
        0: {
            requirementDescription: "Reach 1 Aura point",
            done() {
                return player.a.points.gte(1)
            },
            effectDescription: "Double Aura point gain.",
        },
        1: {
            requirementDescription: "Reach 5 Aura points",
            done() {
                return player.a.points.gte(5)
            },
            effectDescription: "Double point gain.",
        },
        2: {
            requirementDescription: "Reach 25 Aura points",
            done() {
                return player.a.points.gte(25)
            },
            effectDescription: "Increase base point gain by +1.",
        },
        3: {
            requirementDescription: "Reach 100 Aura points",
            done() {
                return player.a.points.gte(100)
            },
            effectDescription: "Double Aura point gain again.",
        },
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


function getFireClickGain() {
    let gain = new Decimal(1).add(buyableEffect("f", 11)).times(buyableEffect("f", 12))
    if (hasMilestone("f", 0)) gain = gain.add(1)
    if (hasUpgrade("f", 12)) gain = gain.times(2)
    if (hasMilestone("f", 1)) gain = gain.times(2)
    if (hasUpgrade("f", 13)) gain = gain.times(upgradeEffect("f", 13))
    if (hasUpgrade("e", 61)) gain = gain.times(2)
    if (hasUpgrade("e", 63)) gain = gain.times(upgradeEffect("e", 63))
    if (hasUpgrade("e", 66)) gain = gain.times(upgradeEffect("e", 66))
    if (hasUpgrade("en", 16)) gain = gain.times(upgradeEffect("en", 16))
    if (hasMilestone("e", 1)) gain = gain.add(1)
    if (hasAchievement("ach", 23)) gain = gain.times(1.25)
    return gain
}

function getEnergyGen() {
    let gain = new Decimal(1)
    if (hasUpgrade("en", 11)) gain = gain.times(2)
    if (hasUpgrade("en", 21)) gain = gain.times(2)
    if (hasMilestone("en", 0)) gain = gain.times(2)
    if (hasMilestone("e", 3)) gain = gain.times(2)
    if (hasUpgrade("e", 65)) gain = gain.times(2)
    if (hasUpgrade("en", 18)) gain = gain.times(upgradeEffect("en", 18))
    if (hasUpgrade("en", 24)) gain = gain.times(upgradeEffect("en", 24))
    return gain
}

function getFireClickCooldown() {
    let cooldown = buyableEffect("f", 13).toNumber()
    if (hasMilestone("f", 2)) cooldown = Math.max(100, cooldown * 0.8)
    return cooldown
}


addLayer("f", {
    name: "fire",
    symbol: "F",
    position: 0,
    branches: [["e", "#ff8c24", 4]],
    startData() { return {
        unlocked: false,
        unlockedByTuff: false,
        points: new Decimal(0),
        lastFireClick: 0,
        challengeStartPoints: new Decimal(0),
    }},
    color: "#ff4500",
    requires: new Decimal("1e16"),
    baseResource: "tuff points",
    baseAmount() {return player.t.points},
    resource: "fire points",
    type: "none",
    row: 2,
    tabFormat: {
        "main tab": {
            content: ["main-display", "clickables", "buyables", "upgrades"],
        },
        milestones: {
            content: ["milestones"],
        },
        trials: {
            content: ["challenges"],
        },
    },
    milestones: {
        0: {
            requirementDescription: "Reach 10 Fire points",
            done() {
                return player.f.points.gte(10)
            },
            effectDescription: "Gain +1 base Fire point per click.",
        },
        1: {
            requirementDescription: "Reach 100 Fire points",
            done() {
                return player.f.points.gte(100)
            },
            effectDescription: "Double Fire point gain.",
        },
        2: {
            requirementDescription: "Reach 1,000 Fire points",
            done() {
                return player.f.points.gte(1000)
            },
            effectDescription: "Reduce the Gather Fire cooldown by 20%, to a 100ms minimum.",
        },
        3: {
            requirementDescription: "Reach 100,000 Fire points",
            done() {
                return player.f.points.gte(100000)
            },
            effectDescription: "Double point gain.",
        },
    },
    challenges: {
        11: {
            name: "Dark Ember Trial",
            completionLimit: 1,
            challengeDescription() {
                let progress = inChallenge(this.layer, this.id)
                    ? player.points.sub(player.f.challengeStartPoints).max(0)
                    : new Decimal(0)
                let restriction = Number(this.id) === 11
                    ? "Aura upgrades and milestones cannot boost main point gain."
                    : "Tuff upgrades do not boost main point gain."
                return restriction + "<br>Progress: "
                    + format(progress) + " / 1,000,000 points"
            },
            goalDescription: "Gain 1,000,000 points while the trial is active.",
            canComplete() {
                return player.points.gte(player.f.challengeStartPoints.add(1000000))
            },
            rewardDescription: "Multiply point gain by 1.5x.",
            rewardEffect() {
                return new Decimal(1.5).pow(challengeCompletions(this.layer, this.id))
            },
            rewardDisplay() {
                return format(this.rewardEffect()) + "x"
            },
            onEnter() {
                player.f.challengeStartPoints = player.points
            },
            unlocked() {
                return player.f.unlockedByTuff
            },
            canEnter() {
                return !maxedChallenge(this.layer, this.id)
            },
        },
        12: {
            name: "Tuffless Trial",
            completionLimit: 1,
            challengeDescription() {
                let progress = inChallenge(this.layer, this.id)
                    ? player.points.sub(player.f.challengeStartPoints).max(0)
                    : new Decimal(0)
                return "Tuff upgrades do not boost main point gain.<br>Progress: "
                    + format(progress) + " / 1,000,000 points"
            },
            goalDescription: "Gain 1,000,000 points while the trial is active.",
            canComplete() {
                return player.points.gte(player.f.challengeStartPoints.add(1000000))
            },
            rewardDescription: "Multiply Tuff point gain by 1.5x.",
            rewardEffect() {
                return new Decimal(1.5).pow(challengeCompletions(this.layer, this.id))
            },
            rewardDisplay() {
                return format(this.rewardEffect()) + "x"
            },
            onEnter() {
                player.f.challengeStartPoints = player.points
            },
            unlocked() {
                return player.f.unlockedByTuff
            },
            canEnter() {
                return !maxedChallenge(this.layer, this.id)
            },
        },
    },
    clickables: {
        11: {
            title: "Gather Fire",
            display() {
                let gain = getFireClickGain()
                let cooldownLeft = Math.max(0, getFireClickCooldown() - (Date.now() - player.f.lastFireClick))
                let status = cooldownLeft > 0 ? "Ready in " + (cooldownLeft / 1000).toFixed(1) + "s" : "Ready"
                return "+" + format(gain) + " Fire points<br>" + status
            },
            canClick() {
                return Date.now() - player.f.lastFireClick >= getFireClickCooldown()
            },
            onClick() {
                player.f.points = player.f.points.add(getFireClickGain())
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
        12: {
            title: "Ember Infusion",
            description: "Double Fire point gain.",
            cost: new Decimal(1000),
        },
        13: {
            title: "Infernal Fuel",
            description: "Fire points boost Fire point gain.",
            cost: new Decimal(10000),
            effect() {
                return player.f.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        14: {
            title: "Ashen Insight",
            description: "Fire points boost point gain.",
            cost: new Decimal(100000),
            effect() {
                return player.f.points.add(1).pow(0.15)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        15: {
            title: "Fire Automation",
            description: "Unlock automatic Fire buyable purchases. Configure it in the Automations tab.",
            cost: new Decimal(5000),
        },
    },
    update() {
        if (!player.f.unlockedByTuff && player.t.points.gte(new Decimal("1e16"))) {
            player.f.unlockedByTuff = true
            player.f.unlocked = true
            needCanvasUpdate = true
        }
        if (hasUpgrade("f", 11) && tmp.f.clickables[11].canClick) clickClickable("f", 11)
        if (hasUpgrade("f", 15) && player.automationToggles.fireBuyables) {
            for (let id of [11, 12, 13]) {
                if (tmp.f.buyables[id].canBuy) buyBuyable("f", id)
            }
        }
    },
    layerShown(){return player.f.unlockedByTuff}
})


addLayer("e", {
    name: "Magma",
    symbol: "M",
    position: 0,
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},
    color: "#ff9b35",
    requires: new Decimal("1e6"),
    resource: "magma",
    baseResource: "Fire points",
    baseAmount() {return player.f.points},
    type: "normal",
    exponent: 0.5,
    row: 3,
    milestones: {
        0: {
            requirementDescription: "Reach 1 Magma",
            done() {
                return player.e.points.gte(1)
            },
            effectDescription: "Double Magma point gain.",
        },
        1: {
            requirementDescription: "Reach 5 Magma",
            done() {
                return player.e.points.gte(5)
            },
            effectDescription: "Gain +1 base Fire point per click.",
        },
        2: {
            requirementDescription: "Reach 25 Magma",
            done() {
                return player.e.points.gte(25)
            },
            effectDescription: "Double point gain.",
        },
        3: {
            requirementDescription: "Reach 100 Magma",
            done() {
                return player.e.points.gte(100)
            },
            effectDescription: "Double Energy generation.",
        },
    },
    resetsNothing() {
        return true
    },
    gainMult() {
        let mult = new Decimal(1)
        if (hasMilestone("e", 0)) mult = mult.times(2)
        if (hasUpgrade("e", 64)) mult = mult.times(upgradeEffect("e", 64))
        if (hasUpgrade("en", 25)) mult = mult.times(2)
        if (hasAchievement("ach", 26)) mult = mult.times(1.5)
        return mult
    },
    tabFormat: {
        "main tab": {
            content: ["main-display", "prestige-button", "resource-display", "upgrades"],
        },
        milestones: {
            content: ["milestones"],
        },
    },
    upgrades: {
        61: {
            title: "Lava Heart",
            description: "Double Fire point gain.",
            cost: new Decimal(1),
        },
        62: {
            title: "Kindling",
            description: "Double point gain.",
            cost: new Decimal(3),
        },
        63: {
            title: "Cinder Engine",
            description: "Magma boosts Fire point gain.",
            cost: new Decimal(10),
            effect() {
                return player.e.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        64: {
            title: "Volcanic Pressure",
            description: "Magma points boost Magma point gain.",
            cost: new Decimal(25),
            effect() {
                return player.e.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        65: {
            title: "Thermal Generator",
            description: "Double Energy generation.",
            cost: new Decimal(50),
        },
        66: {
            title: "Molten Conduit",
            description: "Magma points boost Fire point gain.",
            cost: new Decimal(100),
            effect() {
                return player.e.points.add(1).pow(0.15)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
    },
    layerShown() {
        return player.e.unlocked || player.f.points.gte(new Decimal("1e6"))
    },
})


addLayer("en", {
    name: "Energy",
    symbol: "E",
    position: 1,
    branches: [["e", "#ff9b35", 4]],
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},
    color: "#31cfff",
    resource: "energy",
    type: "none",
    row: 2,
    tooltip() {
        return "Reach 1.00e16 Tuff points and 1.00e16 Aura points to unlock Energy."
    },
    tooltipLocked() {
        return "Requires 1.00e16 Tuff points and 1.00e16 Aura points. You have "
            + format(player.t.points) + " Tuff points and " + format(player.a.points) + " Aura points."
    },
    tabFormat: {
        "main tab": {
            content: [
                "main-display",
                ["display-text", "Energy is generated passively and improved by upgrades and Magma milestones."],
                "upgrades",
            ],
        },
        milestones: {
            content: ["milestones"],
        },
    },
    milestones: {
        0: {
            requirementDescription: "Reach 10 Energy",
            done() {
                return player.en.points.gte(10)
            },
            effectDescription: "Double Energy generation.",
        },
        1: {
            requirementDescription: "Reach 100 Energy",
            done() {
                return player.en.points.gte(100)
            },
            effectDescription: "Increase base point gain by +1.",
        },
        2: {
            requirementDescription: "Reach 1,000 Energy",
            done() {
                return player.en.points.gte(1000)
            },
            effectDescription: "Double point gain.",
        },
    },
    upgrades: {
        11: {
            title: "Power Grid",
            description: "Double Energy generation.",
            cost: new Decimal(5),
        },
        12: {
            title: "Volt Surge",
            description: "Double point gain.",
            cost: new Decimal(25),
        },
        13: {
            title: "Magma Resonance",
            description: "Magma points boost Tuff point gain.",
            cost: new Decimal(100),
            effect() {
                return player.e.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        14: {
            title: "Radiant Current",
            description: "Double Aura point gain.",
            cost: new Decimal(250),
        },
        15: {
            title: "Overcharge",
            description: "Energy points boost point gain.",
            cost: new Decimal(1000),
            effect() {
                return player.en.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        16: {
            title: "Lightning Rod",
            description: "Energy points boost Fire point gain.",
            cost: new Decimal(2500),
            effect() {
                return player.en.points.add(1).pow(0.15)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        17: {
            title: "Tuff Resonator",
            description: "Double Tuff point gain.",
            cost: new Decimal(5000),
        },
        18: {
            title: "Magma Dynamo",
            description: "Magma points boost Energy generation.",
            cost: new Decimal(10000),
            effect() {
                return player.e.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        19: {
            title: "Radiant Pulse",
            description: "Energy points boost Aura point gain.",
            cost: new Decimal(25000),
            effect() {
                return player.en.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        21: {
            title: "Relay Network",
            description: "Double Energy generation.",
            cost: new Decimal(50000),
        },
        22: {
            title: "Ion Storm",
            description: "Energy points boost point gain.",
            cost: new Decimal(100000),
            effect() {
                return player.en.points.add(1).pow(0.15)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        23: {
            title: "Capacitor Bank",
            description: "Increase base point gain by +1.",
            cost: new Decimal(200000),
        },
        24: {
            title: "Tuff Current",
            description: "Tuff points boost Energy generation.",
            cost: new Decimal(400000),
            effect() {
                return player.t.points.add(1).pow(0.05)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        25: {
            title: "Magma Coil",
            description: "Double Magma point gain.",
            cost: new Decimal(750000),
        },
        26: {
            title: "Maximum Current",
            description: "Double point gain.",
            cost: new Decimal(1500000),
        },
    },
    update(diff) {
        if (!player.en.unlocked
            && player.t.points.gte(new Decimal("1e16"))
            && player.a.points.gte(new Decimal("1e16"))) {
            player.en.unlocked = true
            needCanvasUpdate = true
        }
        if (player.en.unlocked && diff > 0) {
            addPoints("en", getEnergyGen().times(diff))
        }
    },
    layerShown() {
        return player.en.unlocked
            || (player.t.points.gte(new Decimal("1e16")) && player.a.points.gte(new Decimal("1e16")))
    },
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
        19: {
            name: "Ember Infusion",
            done() { return hasUpgrade("f", 12) },
            tooltip: "Buy Ember Infusion.",
        },
        21: {
            name: "Infernal Fuel",
            done() { return hasUpgrade("f", 13) },
            tooltip: "Buy Infernal Fuel.",
        },
        22: {
            name: "Ashen Insight",
            done() { return hasUpgrade("f", 14) },
            tooltip: "Buy Ashen Insight.",
        },
        23: {
            name: "Kindled",
            done() { return player.f.points.gte(10000) },
            tooltip: "Reach 10,000 Fire points. Reward: 1.25x Fire point gain.",
        },
        24: {
            name: "Tuff Titan",
            done() { return player.tuffResets >= 100 },
            tooltip: "Complete 100 Tuff resets. Reward: 1.25x point gain.",
        },
        25: {
            name: "Trialblazer",
            done() { return challengeCompletions("f", 11) > 0 || challengeCompletions("f", 12) > 0 },
            tooltip: "Complete either Fire trial. Reward: 1.25x point gain.",
        },
        26: {
            name: "Magma Crown",
            done() { return player.e.points.gte(10) },
            tooltip: "Reach 10 magma. Reward: 1.5x magma gain.",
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