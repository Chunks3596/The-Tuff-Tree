function getObsidianBranchGainMult() {
    let mult = new Decimal(1)
    if (hasUpgrade("ob", 11)) mult = mult.times(2)
    if (hasUpgrade("ob", 15)) mult = mult.times(1.5)
    if (hasUpgrade("ob", 13)) mult = mult.times(player.ob.points.add(1).pow(0.03))
    return mult
}

function fixedUpgradeDisplay(text) {
    return function() {
        return text
    }
}


function makeObsidianBranchLayer(config) {
    let unlockAt = new Decimal(config.unlockAt)
    return {
        name: config.name,
        symbol: config.symbol,
        position: config.position,
        branches: config.branches,
        startData() {
            return {
                unlocked: false,
                points: new Decimal(0),
            }
        },
        color: config.color,
        requires: new Decimal(config.requires),
        resource: config.resource,
        baseResource: config.baseResource,
        baseAmount() {
            return config.baseAmount()
        },
        type: "normal",
        exponent: 0.45,
        row: config.row,
        tooltip() {
            return "Reach " + formatWhole(unlockAt) + " " + config.baseResource + " to unlock " + config.name + "."
        },
        tooltipLocked() {
            return "Requires " + formatWhole(unlockAt) + " " + config.baseResource
                + ". You have " + format(config.baseAmount()) + "."
        },
        update() {
            if (!player[config.id].unlocked && config.baseAmount().gte(unlockAt)) {
                player[config.id].unlocked = true
                needCanvasUpdate = true
            }
        },
        layerShown() {
            return player[config.id].unlocked || config.baseAmount().gte(unlockAt)
        },
        autoUpgrade() {
            return player[config.id].unlocked
                && hasUpgrade("ob", 16)
                && player.automationToggles.obsidianBranchUpgrades
        },
        gainMult() {
            let mult = new Decimal(1)
            if (hasMilestone(config.id, 0)) mult = mult.times(2)
            if (hasUpgrade(config.id, 13)) {
                mult = mult.times(player[config.id].points.add(1).pow(0.03))
            }
            if (config.childGainUpgrade && hasUpgrade(config.childGainUpgrade, 12)) mult = mult.times(2)
            if (config.gainBoostUpgradeIds) {
                for (let id of config.gainBoostUpgradeIds) {
                    if (hasUpgrade(config.id, id)) mult = mult.times(upgradeEffect(config.id, id))
                }
            }
            if (config.externalGainBoostUpgrade
                && hasUpgrade(config.externalGainBoostUpgrade.layer, config.externalGainBoostUpgrade.id)) {
                mult = mult.times(upgradeEffect(
                    config.externalGainBoostUpgrade.layer,
                    config.externalGainBoostUpgrade.id
                ))
            }
            return mult.times(getObsidianBranchGainMult())
        },
        milestones: {
            0: {
                requirementDescription: "Reach 1 " + config.name,
                done() {
                    return player[config.id].points.gte(1)
                },
                effectDescription: "Double " + config.name + " gain.",
            },
        },
        upgrades: Object.assign({
            11: {
                title: config.pointUpgrade,
                description: "Multiply point gain by 1.5x.",
                cost: new Decimal(5),
                effectDisplay: fixedUpgradeDisplay("1.5x point gain"),
            },
            12: {
                title: config.parentUpgrade,
                description: config.parentGainDescription,
                cost: new Decimal(10),
                effectDisplay: fixedUpgradeDisplay(config.parentGainDisplay || config.parentGainDescription.replace("Double ", "2x ")),
            },
            13: {
                title: "Fractured Core",
                description: "The amount of " + config.resource + " you own slightly increases " + config.name + " gain.",
                cost: new Decimal(100),
                effect() {
                    return player[config.id].points.add(1).pow(0.03)
                },
                effectDisplay() {
                    return format(upgradeEffect(config.id, 13)) + "x " + config.name + " gain"
                },
            },
        }, config.extraUpgrades || {}),
        resetProtectionUpgrade: config.resetProtectionUpgrade,
        tabFormat: {
            "main tab": {
                content: ["main-display", "prestige-button", "resource-display", "upgrades"],
            },
            milestones: {
                content: ["milestones"],
            },
        },
    }
}


addLayer("p", {
    name: "prestige", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "P", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    branches: [["t", "#f8a407", 4], ["a", "#0bec43", 4], ["sh", "#b39ddb", 4]],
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
    exponent: 0.45, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1)
        if (hasMilestone("t", 0)) mult = mult.times(2)
        if (hasUpgrade("t", 27)) mult = mult.times(2)
        if (hasUpgrade("a", 37)) mult = mult.times(2)
        if (hasUpgrade("p", 18)) mult = mult.times(1.30)
        if (hasUpgrade("p", 15)) mult = mult.times(player.points.add(1).pow(0.12))
        if (hasUpgrade("p", 20)) mult = mult.times(player.p.points.add(1).pow(0.05))
        if (hasUpgrade("p", 23)) mult = mult.times(new Decimal(1.01).pow(player.p.upgrades.length))
        if (hasUpgrade("p", 26)) mult = mult.times(player.p.total.add(1).pow(0.02))
        if (hasUpgrade("p", 27)) mult = mult.times(player.p.points.add(1).pow(0.02))
        if (hasUpgrade("sh", 12)) mult = mult.times(2)
        return mult
    },  
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    passiveGeneration() {
        return hasUpgrade("p", 28) ? 0.1 : 0
    },
    autoUpgrade() {
        return hasUpgrade("t", 26) && player.automationToggles.prestigeUpgrades
    },
    autoPrestige() {
        return hasUpgrade("t", 29) && player.automationToggles.prestigeResets
    },
    doReset(resettingLayer) {
        if (tmp[resettingLayer].row > tmp.p.row) layerDataReset("p")
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "p", description: "P: Reset for prestige points", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    upgrades: {
        11: {
            title: "Begin",
            description: "Generate an additional 3 points per second.",
            cost: new Decimal(1),
            effectDisplay: fixedUpgradeDisplay("+3 points per second"),
        },
        12: {
            title: "Prestige Boost",
            description: "Prestige points boost point gain.",
            cost: new Decimal(2),
            effect() {
                return player[this.layer].points.add(1).pow(hasUpgrade(this.layer, 14) ? 0.24 : 0.18)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        27: {
            title: "Prestige Echo",
            description: "Prestige points slightly boost Prestige point gain.",
            cost: new Decimal(1000000),
            effect() {
                return player.p.points.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Prestige point gain"
            },
        },
        28: {
            title: "Passive Prestige",
            description: "Gain 10% of your current Prestige reset gain per second.",
            cost: new Decimal(100000),
        },
        13: {
            title: "Self-Synergy",
            description: "Points very slightly boost their own gain.",
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
            cost: new Decimal(8),
            effect() {
                return player.points.add(1).pow(0.18)
            },
        },
        14: {
            title: "Prestigious Intensity",
            description: "Increase Prestige Boost's exponent from 0.18 to 0.24.",
            cost: new Decimal(15),
            effectDisplay: fixedUpgradeDisplay("Prestige Boost exponent: 0.24"),
        },
        15: {
            title: "More Prestige",
            description: "Points boost Prestige point gain.",
            cost: new Decimal(40),
            effect() {
                return player.points.add(1).pow(0.12)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        16: {
            title: "Massive Points",
            description: "Multiply point gain by 12x.",
            cost: new Decimal(80),
            effect() {
                return new Decimal(12)
            },
            effectDisplay: fixedUpgradeDisplay("12x point gain"),
        },
        17: {
            title: "Upgrade Power",
            description: "Each purchased Prestige upgrade slightly boosts point gain.",
            cost: new Decimal(160),
            effect() {
                return new Decimal(1.25).pow(player.p.upgrades.length)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        18: {
            title: "Prestige Mastery",
            description: "Increase Prestige point gain by 30%.",
            cost: new Decimal(800),
            effectDisplay: fixedUpgradeDisplay("1.30x Prestige point gain"),
        },
        19: {
            title: "Prestige Ascension",
            description: "Raise point gain to the power of 1.07.",
            cost: new Decimal(2000),
            effectDisplay: fixedUpgradeDisplay("Point gain ^1.07"),
        },
        20: {
            title: "Reverse Prestige",
            description: "Prestige points boost Prestige point gain.",
            cost: new Decimal(5000),
            effect() {
                return player.p.points.add(1).pow(0.1   )
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        21: {
            title: "Prestige Legacy",
            description: "Total Prestige points slightly boost point gain.",
            cost: new Decimal(12500),
            effect() {
                return player.p.total.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        22: {
            title: "Slow Burn",
            description: "Increase base point gain by +0.25 points per second.",
            cost: new Decimal(30000),
            effectDisplay: fixedUpgradeDisplay("+0.25 points per second"),
        },
        23: {
            title: "Column Leader",
            description: "Purchased Prestige upgrades slightly boost Prestige point gain.",
            cost: new Decimal(75000),
            effect() {
                return new Decimal(1.1).pow(player.p.upgrades.length)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        24: {
            title: "Solar Potential",
            description: "Raise point gain to the power of 1.04.",
            cost: new Decimal(150000),
            effectDisplay: fixedUpgradeDisplay("Point gain ^1.04"),
        },
        25: {
            title: "Prestige Resonance",
            description: "Prestige points boost point gain.",
            cost: new Decimal(300000),
            effect() {
                return player.p.points.add(1).pow(0.04)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        26: {
            title: "Long Game",
            description: "Total Prestige points boost Prestige point gain.",
            cost: new Decimal(800000),
            effect() {
                return player.p.total.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
    },
    tabFormat: ["main-display", "prestige-button", "resource-display", "upgrades"],
    layerShown(){return true}
})


addLayer("t", {
    name: "tuff", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "T", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    branches: [["f", "#ff4500", 4], ["en", "#31cfff", 4], ["w", "#29b6f6", 4], ["co", "#70645c", 4]],
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#f8a407",
    requires: new Decimal(500000), // Can be a function that takes requirement increases into account
    resource: "tuff points", // Name of prestige currency
    baseResource: "Points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.45, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        let mult = new Decimal(1)
        if (hasMilestone("t", 1)) mult = mult.times(2)
        if (hasMilestone("t", 3)) mult = mult.times(2)
        if (hasMilestone("t", 5)) mult = mult.times(2)
        if (challengeCompletions("f", 12) > 0) mult = mult.times(1.5)
        if (hasUpgrade("t", 22)) mult = mult.times(2)
        if (hasUpgrade("t", 25)) mult = mult.times(upgradeEffect("t", 25))
        if (hasUpgrade("t", 28)) mult = mult.times(upgradeEffect("t", 28))
        if (hasUpgrade("t", 30)) mult = mult.times(player.t.points.add(1).pow(0.03))
        if (buyableEffect("b", 16).gt(1)) mult = mult.times(buyableEffect("b", 16))
        if (hasUpgrade("en", 13)) mult = mult.times(upgradeEffect("en", 13))
        if (hasUpgrade("en", 17)) mult = mult.times(2)
        if (hasMilestone("en", 4)) mult = mult.times(player.en.points.add(1).pow(0.05))
        if (hasUpgrade("w", 14)) mult = mult.times(2)
        if (hasUpgrade("co", 12)) mult = mult.times(2)
        return mult
    },  
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    autoUpgrade() {
        return hasUpgrade("en", 39) && player.automationToggles.tuffUpgrades
    },
    doReset(resettingLayer) {
        if (tmp[resettingLayer].row > tmp.t.row) {
            let permanentUpgrades = hasUpgrade("t", 32)
                ? player.t.upgrades.filter(id => [26, 29, 31, 32].includes(Number(id)))
                : []
            layerDataReset("t")
            player.t.upgrades = permanentUpgrades
        }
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
            effectDescription: "Double Prestige point gain.",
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
    resetProtectionUpgrade: 31,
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
            effectDisplay: fixedUpgradeDisplay("2x Tuff point gain"),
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
                return player.t.points.add(1).pow(0.2)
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
                return player.t.points.add(1).pow(0.15)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        26: {
            title: "Prestige Automation",
            description: "When enabled in the Automations tab, automatically buy affordable Prestige upgrades.",
            cost: new Decimal(25),
            effectDisplay: fixedUpgradeDisplay("Prestige upgrade auto-buy unlocked"),
        },
        27: {
            title: "Prestige Power",
            description: "Double Prestige point gain.",
            cost: new Decimal(5000),
            effectDisplay: fixedUpgradeDisplay("2x Prestige point gain"),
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
            description: "When enabled in the Automations tab, automatically Prestige whenever possible.",
            cost: new Decimal(20000),
            effectDisplay: fixedUpgradeDisplay("Automatic Prestige resets unlocked"),
        },
        30: {
            title: "Tuff Echo",
            description: "Tuff points slightly boost Tuff point gain.",
            cost: new Decimal(1000000),
            effect() {
                return player.t.points.add(1).pow(0.03)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Tuff point gain"
            },
        },
        31: {
            title: "Tuff Foundations",
            description: "Tuff resets no longer reset any lower layers, and Prestige resets no longer reset points.",
            cost: new Decimal(10000000),
            effectDisplay: fixedUpgradeDisplay("Preserves lower layers on Tuff resets and points on Prestige resets"),
        },
        32: {
            title: "Tuff Legacy",
            description: "Permanently keeps Tuff Foundations, Prestige Automation, Prestige Autoreset, and this upgrade through higher-row resets.",
            cost: new Decimal("1e57"),
            effectDisplay: fixedUpgradeDisplay("Permanently preserves Tuff Foundations, Prestige Automation, and Prestige Autoreset"),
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
    branches: [["en", "#31cfff", 4], ["b", "#b87950", 4], ["pr", "#b39ddb", 4]],
    startData() { return {
        unlocked: true,
        points: new Decimal(0),
    }},
    color: "#0bec43",
    requires: new Decimal(50000),
    resource: "aura points",
    baseResource: "Points",
    baseAmount() {return player.points},
    type: "normal",
    exponent: 0.45,
    gainMult() {
        let mult = new Decimal(1)
        if (hasMilestone("a", 0)) mult = mult.times(2)
        if (hasMilestone("a", 3)) mult = mult.times(2)
        if (hasUpgrade("a", 36)) mult = mult.times(upgradeEffect("a", 36))
        if (hasUpgrade("en", 14)) mult = mult.times(2)
        if (hasUpgrade("en", 19)) mult = mult.times(upgradeEffect("en", 19))
        if (buyableEffect("b", 14).gt(1)) mult = mult.times(buyableEffect("b", 14))
        if (hasUpgrade("a", 39)) mult = mult.times(player.a.points.add(1).pow(0.02))
        if (hasUpgrade("pr", 12)) mult = mult.times(2)
        return mult
    },
    autoUpgrade() {
        return hasUpgrade("en", 40) && player.automationToggles.auraUpgrades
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
            effectDisplay: fixedUpgradeDisplay("2x point gain"),
        },
        32: {
            title: "Bright Spark",
            description: "Double point gain.",
            cost: new Decimal(2),
            effectDisplay: fixedUpgradeDisplay("2x point gain"),
        },
        33: {
            title: "Aura Mastery",
            description: "Aura points boost point gain.",
            cost: new Decimal(5),
            effect() {
                return player.a.points.add(1).pow(0.2)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        34: {
            title: "Steady Light",
            description: "Increase base point gain by +1 point per second.",
            cost: new Decimal(10),
            effectDisplay: fixedUpgradeDisplay("+1 point per second"),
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
            effectDisplay: fixedUpgradeDisplay("2x Prestige point gain"),
        },
        39: {
            title: "Aura Echo",
            description: "Aura points slightly boost Aura point gain.",
            cost: new Decimal(100000),
            effect() {
                return player.a.points.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Aura point gain"
            },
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


addLayer("w", {
    name: "Water",
    symbol: "W",
    position: -1,
    branches: [["tg", "#4dd0e1", 4]],
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},
    color: "#29b6f6",
    requires: new Decimal("1e15"),
    resource: "water",
    baseResource: "Tuff points",
    baseAmount() { return player.t.points },
    type: "normal",
    exponent: 0.35,
    row: 2,
    resetProtectionUpgrade: 28,
    tooltip() {
        return "Reach 1.00e12 Tuff points to unlock Water."
    },
    tooltipLocked() {
        return "Requires 1.00e12 Tuff points. You have " + format(player.t.points) + "."
    },
    update() {
        if (!player.w.unlocked && player.t.points.gte(1e12)) {
            player.w.unlocked = true
            needCanvasUpdate = true
        }
    },
    layerShown() {
        return player.w.unlocked || player.t.points.gte(1e12)
    },
    autoUpgrade() {
        return player.w.unlocked && hasUpgrade("tg", 14) && player.automationToggles.waterUpgrades
    },
    gainMult() {
        let mult = new Decimal(1)
        if (hasMilestone("w", 0)) mult = mult.times(2)
        if (hasUpgrade("w", 13)) mult = mult.times(player.t.points.add(1).pow(0.01))
        if (hasUpgrade("tg", 12)) mult = mult.times(2)
        if (hasUpgrade("w", 15)) mult = mult.times(player.w.points.add(1).pow(0.02))
        if (hasUpgrade("w", 16)) mult = mult.times(2)
        if (hasUpgrade("w", 17)) mult = mult.times(upgradeEffect("w", 17))
        if (hasUpgrade("w", 18)) mult = mult.times(upgradeEffect("w", 18))
        if (hasUpgrade("w", 19)) mult = mult.times(2)
        if (hasUpgrade("w", 20)) mult = mult.times(upgradeEffect("w", 20))
        if (hasUpgrade("w", 21)) mult = mult.times(upgradeEffect("w", 21))
        if (hasUpgrade("w", 22)) mult = mult.times(2)
        if (hasUpgrade("w", 23)) mult = mult.times(upgradeEffect("w", 23))
        if (hasUpgrade("w", 24)) mult = mult.times(upgradeEffect("w", 24))
        if (hasUpgrade("w", 25)) mult = mult.times(1.5)
        if (hasUpgrade("w", 26)) mult = mult.times(2)
        if (hasUpgrade("w", 27)) mult = mult.times(upgradeEffect("w", 27))
        return mult
    },
    milestones: {
        0: {
            requirementDescription: "Reach 1 Water",
            done() { return player.w.points.gte(1) },
            effectDescription: "Double Water gain.",
        },
        1: {
            requirementDescription: "Reach 10 Water",
            done() { return player.w.points.gte(10) },
            effectDescription: "Increase base point gain by +1.",
        },
        2: {
            requirementDescription: "Reach 100 Water",
            done() { return player.w.points.gte(100) },
            effectDescription: "Double point gain.",
        },
    },
    upgrades: {
        11: {
            title: "Raincatcher",
            description: "Double point gain.",
            cost: new Decimal(1),
            effectDisplay: fixedUpgradeDisplay("2x point gain"),
        },
        12: {
            title: "Deep Current",
            description: "Water points boost point gain.",
            cost: new Decimal(3),
            effect() {
                return player.w.points.add(1).pow(0.2)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        13: {
            title: "River Trade",
            description: "Tuff points very slightly boost Water gain.",
            cost: new Decimal(25),
            effect() {
                return player.t.points.add(1).pow(0.03)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
        28: {
            title: "Floodproof Foundations",
            description: "Water resets no longer reset any lower layers.",
            cost: new Decimal(100000000000000),
            effectDisplay: fixedUpgradeDisplay("Preserves all lower layers on Water resets"),
        },
        14: {
            title: "Floodplain",
            description: "Double Tuff point gain.",
            cost: new Decimal(20),
            effectDisplay: fixedUpgradeDisplay("2x Tuff point gain"),
        },
        15: {
            title: "Water Echo",
            description: "Water points slightly boost Water gain.",
            cost: new Decimal(10000),
            effect() {
                return player.w.points.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
        16: {
            title: "Overflow",
            description: "Double Water gain.",
            cost: new Decimal(100000),
            effectDisplay: fixedUpgradeDisplay("2x Water gain"),
        },
        17: {
            title: "Deep Reservoir",
            description: "Water points more strongly boost Water gain.",
            cost: new Decimal(1000000),
            effect() {
                return player.w.points.add(1).pow(0.05)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
        18: {
            title: "Monsoon",
            description: "Tuff points boost Water gain.",
            cost: new Decimal(10000000),
            effect() {
                return player.t.points.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
        19: {
            title: "Flood Engine",
            description: "Double Water gain.",
            cost: new Decimal(100000000),
            effectDisplay: fixedUpgradeDisplay("2x Water gain"),
        },
        20: {
            title: "Cloudburst",
            description: "Water points strongly boost Water gain.",
            cost: new Decimal(1000000000),
            effect() {
                return player.w.points.add(1).pow(0.08)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
        21: {
            title: "Aquifer Network",
            description: "Tuff points more strongly boost Water gain.",
            cost: new Decimal(10000000000),
            effect() {
                return player.t.points.add(1).pow(0.03)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
        22: {
            title: "Pressure Pump",
            description: "Double Water gain.",
            cost: new Decimal(100000000000),
            effectDisplay: fixedUpgradeDisplay("2x Water gain"),
        },
        23: {
            title: "Deep Aquifer",
            description: "Water points strongly boost Water gain.",
            cost: new Decimal(1000000000000),
            effect() {
                return player.w.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
        24: {
            title: "Current Network",
            description: "Tuff points strongly boost Water gain.",
            cost: new Decimal(10000000000000),
            effect() {
                return player.t.points.add(1).pow(0.04)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
        25: {
            title: "Waterwheel",
            description: "Increase Water gain by 50%.",
            cost: new Decimal(250000),
            effectDisplay: fixedUpgradeDisplay("1.5x Water gain"),
        },
        26: {
            title: "Rain Gauge",
            description: "Double Water gain.",
            cost: new Decimal(2500000),
            effectDisplay: fixedUpgradeDisplay("2x Water gain"),
        },
        27: {
            title: "Runoff Channels",
            description: "Tuff points boost Water gain.",
            cost: new Decimal(25000000),
            effect() {
                return player.t.points.add(1).pow(0.025)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Water gain"
            },
        },
    },
    tabFormat: {
        "main tab": {
            content: [
                "main-display",
                "prestige-button",
                "resource-display",
                "upgrades",
            ],
        },
        milestones: {
            content: ["milestones"],
        },
    },
})


addLayer("b", {
    name: "Bricks",
    symbol: "B",
    position: 2,
    branches: [["ks", "#a96d4d", 4]],
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
        buildingsConverted: false,
    }},
    color: "#b87950",
    requires: new Decimal("1e8"),
    resource: "bricks",
    showTotal: true,
    baseResource: "Aura points",
    baseAmount() { return player.a.points },
    type: "normal",
    exponent: 0.5,
    row: 2,
    tooltip() {
        return "Reach 1.00e6 Aura points to unlock Bricks."
    },
    tooltipLocked() {
        return "Requires 1.00e6 Aura points. You have " + format(player.a.points) + "."
    },
    update() {
        if (!player.b.unlocked && player.a.points.gte(1e6)) {
            player.b.unlocked = true
            needCanvasUpdate = true
        }
        if (!player.b.buildingsConverted) {
            let legacyBuildingIds = [11, 12, 13, 14]
            for (let id of legacyBuildingIds) {
                if (player.b.upgrades.some(upgradeId => Number(upgradeId) === id)
                    && getBuyableAmount("b", id).lt(1)) {
                    addBuyables("b", id, 1)
                }
            }
            player.b.upgrades = player.b.upgrades.filter(id => !legacyBuildingIds.includes(Number(id)))
            player.b.buildingsConverted = true
        }
    },
    layerShown() {
        return player.b.unlocked || player.a.points.gte(1e6)
    },
    gainMult() {
        let mult = new Decimal(1)
        if (hasMilestone("b", 0)) mult = mult.times(2)
        mult = mult.times(player.a.points.add(1).pow(buyableEffect("b", 13).times(0.01)))
        if (hasUpgrade("ks", 12)) mult = mult.times(2)
        return mult
    },
    milestones: {
        0: {
            requirementDescription: "Reach 1 Brick",
            done() { return player.b.total.gte(1) },
            effectDescription: "Double Bricks gain.",
        },
        1: {
            requirementDescription: "Reach 10 Bricks",
            done() { return player.b.total.gte(10) },
            effectDescription: "Increase base point gain by +1.",
        },
        2: {
            requirementDescription: "Reach 100 Bricks",
            done() { return player.b.total.gte(100) },
            effectDescription: "Double point gain.",
        },
    },
    buyables: {
        11: {
            title: "Workshop",
            cost(x) {
                return new Decimal(5).times(new Decimal(3).pow(x))
            },
            canAfford() {
                return player.b.points.gte(this.cost())
            },
            effect(x) {
                return new Decimal(1.5).pow(x)
            },
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Effect per level: x1.5 point gain"
                    + "<br>Current effect: x" + format(buyableEffect(this.layer, this.id)) + " point gain"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Bricks"
            },
            buy() {
                player.b.points = player.b.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
        12: {
            title: "Foundation",
            cost(x) {
                return new Decimal(10).times(new Decimal(3).pow(x))
            },
            canAfford() {
                return player.b.points.gte(this.cost())
            },
            effect(x) {
                return x.times(0.25)
            },
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Effect per level: +0.25 points per second"
                    + "<br>Current effect: +" + format(buyableEffect(this.layer, this.id)) + " points per second"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Bricks"
            },
            buy() {
                player.b.points = player.b.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
        13: {
            title: "Kiln",
            cost(x) {
                return new Decimal(50).times(new Decimal(5).pow(x))
            },
            canAfford() {
                return player.b.points.gte(this.cost())
            },
            effect(x) {
                return x
            },
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Effect per level: +0.01 to the Aura-based Bricks gain exponent"
                    + "<br>Current effect: x" + format(player.a.points.add(1).pow(buyableEffect(this.layer, this.id).times(0.01))) + " Bricks gain"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Bricks"
            },
            buy() {
                player.b.points = player.b.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
        14: {
            title: "Stronghold",
            cost(x) {
                return new Decimal(50).times(new Decimal(3).pow(x))
            },
            canAfford() {
                return player.b.points.gte(this.cost())
            },
            effect(x) {
                return new Decimal(1.25).pow(x)
            },
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Effect per level: x1.25 Aura point gain"
                    + "<br>Current effect: x" + format(buyableEffect(this.layer, this.id)) + " Aura point gain"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Bricks"
            },
            buy() {
                player.b.points = player.b.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
        15: {
            title: "Exchange",
            cost(x) {
                return new Decimal(100).times(new Decimal(3).pow(x))
            },
            canAfford() {
                return player.b.points.gte(this.cost())
            },
            effect(x) {
                return new Decimal(1.15).pow(x)
            },
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Effect per level: x1.15 point gain"
                    + "<br>Current effect: x" + format(buyableEffect(this.layer, this.id)) + " point gain"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Bricks"
            },
            buy() {
                player.b.points = player.b.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
        16: {
            title: "Tuff Mortar",
            cost(x) {
                return new Decimal(250).times(new Decimal(4).pow(x))
            },
            canAfford() {
                return player.b.points.gte(this.cost())
            },
            effect(x) {
                return new Decimal(1.25).pow(x)
            },
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Effect per level: x1.25 Tuff point gain"
                    + "<br>Current effect: x" + format(buyableEffect(this.layer, this.id)) + " Tuff point gain"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Bricks"
            },
            buy() {
                player.b.points = player.b.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
    },
    tabFormat: {
        "main tab": {
            content: [
                "main-display",
                "prestige-button",
                "resource-display",
                ["display-text", "Spend Bricks to build structures with different, stackable boosts."],
                "buyables",
            ],
        },
        milestones: {
            content: ["milestones"],
        },
    },
    automate() {
        if (!player.b.unlocked || !hasUpgrade("ks", 14) || !player.automationToggles.brickBuildings) return
        for (let id in tmp.b.buyables) {
            if (tmp.b.buyables[id].canBuy) buyBuyable("b", id)
        }
    },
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
    if (hasUpgrade("e", 69)) gain = gain.times(2)
    if (hasUpgrade("co", 19)) gain = gain.times(upgradeEffect("co", 19))
    if (hasUpgrade("ci", 12)) gain = gain.times(2)
    if (hasUpgrade("f", 16)) gain = gain.times(player.ci.points.add(1).pow(0.02))
    if (hasUpgrade("en", 16)) gain = gain.times(upgradeEffect("en", 16))
    if (hasMilestone("e", 1)) gain = gain.add(1)
    if (hasAchievement("ach", 23)) gain = gain.times(1.25)
    return gain
}

function getEnergyGen() {
    let gain = new Decimal(1)
    if (hasUpgrade("en", 11)) gain = gain.times(2.1)
    if (hasUpgrade("en", 21)) gain = gain.times(2.1)
    if (hasUpgrade("en", 20)) gain = gain.times(2.1)
    if (hasUpgrade("en", 28)) gain = gain.times(2.1)
    if (hasUpgrade("en", 30)) gain = gain.times(2.1)
    if (hasUpgrade("en", 31)) gain = gain.times(2.1)
    if (hasUpgrade("en", 32)) gain = gain.times(2.1)
    if (hasUpgrade("en", 33)) gain = gain.times(2.1)
    if (hasUpgrade("en", 34)) gain = gain.times(2.1)
    if (hasUpgrade("en", 35)) gain = gain.times(2.1)
    if (hasUpgrade("en", 36)) gain = gain.times(2.1)
    if (hasUpgrade("sp", 12)) gain = gain.times(2.1)
    if (hasUpgrade("en", 37)) gain = gain.times(player.sp.points.add(1).pow(0.033))
    if (hasMilestone("en", 0)) gain = gain.times(2)
    if (hasMilestone("en", 3)) gain = gain.times(2)
    if (hasMilestone("en", 5)) gain = gain.times(2)
    if (hasMilestone("e", 3)) gain = gain.times(2)
    if (hasUpgrade("e", 65)) gain = gain.times(2.1)
    if (hasUpgrade("e", 70)) gain = gain.times(upgradeEffect("e", 70))
    if (hasUpgrade("en", 18)) gain = gain.times(upgradeEffect("en", 18))
    if (hasUpgrade("en", 24)) gain = gain.times(upgradeEffect("en", 24))
    if (hasUpgrade("en", 27)) gain = gain.times(upgradeEffect("en", 27))
    if (hasUpgrade("en", 29)) gain = gain.times(upgradeEffect("en", 29))
    return gain
}

function getFireClickCooldown() {
    let cooldown = buyableEffect("f", 13).toNumber()
    if (hasMilestone("f", 2)) cooldown = Math.max(10, cooldown * 0.8)
    return cooldown
}


addLayer("f", {
    name: "fire",
    symbol: "F",
    position: 0,
    branches: [["e", "#ff8c24", 4], ["ci", "#ff7043", 4]],
    startData() { return {
        unlocked: false,
        unlockedByTuff: false,
        points: new Decimal(0),
        lastFireClick: 0,
        challengeStartPoints: new Decimal(0),
    }},
    color: "#ff4500",
    requires: new Decimal("1e17"),
    baseResource: "tuff points",
    baseAmount() {return player.t.points},
    resource: "fire points",
    type: "none",
    row: 2,
    tabFormat: {
        "main tab": {
            content: [
                "main-display",
                "clickables",
                "buyables",
                "upgrades",
            ],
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
                    + "<br>Effect per level: +1 base Fire point per click"
                    + "<br>Current effect: +" + formatWhole(buyableEffect(this.layer, this.id)) + " base Fire points per click"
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
                    + "<br>Effect per level: x2 Fire point gain"
                    + "<br>Current effect: x" + format(buyableEffect(this.layer, this.id)) + " Fire point gain"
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
                return new Decimal(Math.max(10, 1000 * Math.pow(0.9, x.toNumber())))
            },
            purchaseLimit: new Decimal(44),
            display() {
                return "Level: " + formatWhole(getBuyableAmount(this.layer, this.id))
                    + "<br>Effect per level: 10% shorter cooldown, to a 0.01s minimum"
                    + "<br>Current effect: " + format(new Decimal(getFireClickCooldown()).div(1000)) + "s Gather Fire cooldown"
                    + "<br>Cost: " + formatWhole(this.cost()) + " Fire points"
            },
            buy() {
                player.f.points = player.f.points.sub(this.cost())
                addBuyables(this.layer, this.id, 1)
            },
        },
    },
    upgrades: {
        12: {
            title: "Ember Infusion",
            description: "Double Fire point gain.",
            cost: new Decimal(1000),
            effectDisplay: fixedUpgradeDisplay("2x Fire point gain"),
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
        16: {
            title: "Cinder Furnace",
            description: "Cinders slightly boost Fire point gain.",
            cost: new Decimal(100000),
            effect() {
                return player.ci.points.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Fire point gain"
            },
        },
    },
    autoUpgrade() {
        return player.f.unlocked && hasUpgrade("ci", 16) && player.automationToggles.fireUpgrades
    },
    update() {
        if (!player.f.unlockedByTuff && player.t.points.gte(new Decimal("1e17"))) {
            player.f.unlockedByTuff = true
            player.f.unlocked = true
            needCanvasUpdate = true
        }
        if (hasUpgrade("ci", 14) && player.automationToggles.fireClick
            && tmp.f.clickables[11].canClick) clickClickable("f", 11)
        if (hasUpgrade("ci", 15) && player.automationToggles.fireBuyables) {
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
    branches: [["ge", "#a97852", 4]],
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},
    color: "#ff9b35",
    requires: new Decimal("1e19"),
    resource: "magma",
    baseResource: "Fire points",
    baseAmount() {return player.f.points},
    type: "normal",
    exponent: 0.45,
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
    gainMult() {
        let mult = new Decimal(1)
        if (hasMilestone("e", 0)) mult = mult.times(2)
        if (hasUpgrade("e", 64)) mult = mult.times(upgradeEffect("e", 64))
        if (hasUpgrade("e", 67)) mult = mult.times(2)
        if (hasUpgrade("e", 68)) mult = mult.times(upgradeEffect("e", 68))
        if (hasUpgrade("en", 25)) mult = mult.times(2)
        if (hasUpgrade("co", 20)) mult = mult.times(upgradeEffect("co", 20))
        if (hasAchievement("ach", 26)) mult = mult.times(1.5)
        if (hasUpgrade("ge", 12)) mult = mult.times(2)
        if (hasUpgrade("e", 71)) mult = mult.times(player.ge.points.add(1).pow(0.02))
        return mult
    },
    autoUpgrade() {
        return player.e.unlocked && hasUpgrade("ge", 15) && player.automationToggles.magmaUpgrades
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
            effectDisplay: fixedUpgradeDisplay("2x Fire point gain"),
        },
        62: {
            title: "Kindling",
            description: "Double point gain.",
            cost: new Decimal(3),
            effectDisplay: fixedUpgradeDisplay("2x point gain"),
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
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(50),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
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
        67: {
            title: "Eruption",
            description: "Double Magma gain.",
            cost: new Decimal(250),
            effectDisplay: fixedUpgradeDisplay("2x Magma gain"),
        },
        68: {
            title: "Molten Depths",
            description: "Magma points boost Magma gain.",
            cost: new Decimal(1000),
            effect() {
                return player.e.points.add(1).pow(0.1)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        69: {
            title: "Blazing Mantle",
            description: "Double Fire point gain.",
            cost: new Decimal(5000),
            effectDisplay: fixedUpgradeDisplay("2x Fire point gain"),
        },
        70: {
            title: "Geothermal Engine",
            description: "Magma points boost Energy generation.",
            cost: new Decimal(25000),
            effect() {
                return player.e.points.add(1).pow(0.11)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        71: {
            title: "Geode Pressure",
            description: "Geodes slightly boost Magma gain.",
            cost: new Decimal(100000),
            effect() {
                return player.ge.points.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Magma gain"
            },
        },
    },
    layerShown() {
        return player.e.unlocked || player.f.points.gte(new Decimal("1e19"))
    },
})


addLayer("en", {
    name: "Energy",
    symbol: "E",
    position: 1,
    branches: [["e", "#ff9b35", 4], ["sp", "#4fc3f7", 4]],
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
    }},
    color: "#31cfff",
    resource: "energy",
    type: "none",
    row: 2,
    tooltip() {
        return "Reach 1.00e17 Tuff points and 1.00e17 Aura points to unlock Energy."
    },
    tooltipLocked() {
        return "Requires 1.00e17 Tuff points and 1.00e17 Aura points. You have "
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
        3: {
            requirementDescription: "Reach 10,000 Energy",
            done() {
                return player.en.points.gte(10000)
            },
            effectDescription: "Double Energy generation.",
        },
        4: {
            requirementDescription: "Reach 100,000 Energy",
            done() {
                return player.en.points.gte(100000)
            },
            effectDescription: "Energy points boost Tuff point gain.",
        },
        5: {
            requirementDescription: "Reach 1,000,000 Energy",
            done() {
                return player.en.points.gte(1000000)
            },
            effectDescription: "Double Energy generation again.",
        },
        6: {
            requirementDescription: "Reach 10,000,000 Energy",
            done() {
                return player.en.points.gte(10000000)
            },
            effectDescription: "Double point gain.",
        },
    },
    upgrades: {
        11: {
            title: "Power Grid",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(5),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        12: {
            title: "Volt Surge",
            description: "Double point gain.",
            cost: new Decimal(25),
            effectDisplay: fixedUpgradeDisplay("2x point gain"),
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
            effectDisplay: fixedUpgradeDisplay("2x Aura point gain"),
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
            effectDisplay: fixedUpgradeDisplay("2x Tuff point gain"),
        },
        18: {
            title: "Magma Dynamo",
            description: "Magma points boost Energy generation.",
            cost: new Decimal(10000),
            effect() {
                return player.e.points.add(1).pow(0.11)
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
        20: {
            title: "Auxiliary Generator",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(35000),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        21: {
            title: "Relay Network",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(50000),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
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
            description: "Increase base point gain by +1 point per second.",
            cost: new Decimal(200000),
            effectDisplay: fixedUpgradeDisplay("+1 point per second"),
        },
        24: {
            title: "Tuff Current",
            description: "Tuff points boost Energy generation.",
            cost: new Decimal(400000),
            effect() {
                return player.t.points.add(1).pow(0.04)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        25: {
            title: "Magma Coil",
            description: "Double Magma point gain.",
            cost: new Decimal(750000),
            effectDisplay: fixedUpgradeDisplay("2x Magma gain"),
        },
        26: {
            title: "Maximum Current",
            description: "Double point gain.",
            cost: new Decimal(1500000),
            effectDisplay: fixedUpgradeDisplay("2x point gain"),
        },
        27: {
            title: "Feedback Loop",
            description: "Energy points boost Energy generation.",
            cost: new Decimal(7500),
            effect() {
                return player.en.points.add(1).pow(0.22)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        28: {
            title: "Twin Turbine",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(6000000),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        29: {
            title: "Tuff-Fed Dynamo",
            description: "Tuff points boost Energy generation.",
            cost: new Decimal(12000000),
            effect() {
                return player.t.points.add(1).pow(0.055)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        30: {
            title: "Power Amplifier",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(500),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        31: {
            title: "Energy Surge",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(1500),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        32: {
            title: "Copper Coil",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(350),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        33: {
            title: "Resonant Cell",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(750),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        34: {
            title: "Charged Conduit",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(2000),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        35: {
            title: "Spark Cascade",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(4000),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        36: {
            title: "Arc Reactor",
            description: "Increase Energy generation to 2.1x.",
            cost: new Decimal(9000),
            effectDisplay: fixedUpgradeDisplay("2.1x Energy generation"),
        },
        37: {
            title: "Spark Amplifier",
            description: "Sparks slightly boost Energy generation.",
            cost: new Decimal(2000000),
            effect() {
                return player.sp.points.add(1).pow(0.033)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Energy generation"
            },
        },
        39: {
            title: "Tuff Upgrade Relay",
            description: "When enabled in the Automations tab, automatically buy affordable Tuff upgrades.",
            cost: new Decimal(20000000),
            effectDisplay: fixedUpgradeDisplay("Tuff upgrade auto-buy unlocked"),
        },
        40: {
            title: "Aura Upgrade Relay",
            description: "When enabled in the Automations tab, automatically buy affordable Aura upgrades.",
            cost: new Decimal(30000000),
            effectDisplay: fixedUpgradeDisplay("Aura upgrade auto-buy unlocked"),
        },
    },
    autoUpgrade() {
        return player.en.unlocked && hasUpgrade("sp", 14) && player.automationToggles.energyUpgrades
    },
    update(diff) {
        if (!player.en.unlocked
            && player.t.points.gte(new Decimal("1e17"))
            && player.a.points.gte(new Decimal("1e17"))) {
            player.en.unlocked = true
            needCanvasUpdate = true
        }
        if (player.en.unlocked && diff > 0) {
            addPoints("en", getEnergyGen().times(diff))
        }
    },
    layerShown() {
        return player.en.unlocked
            || (player.t.points.gte(new Decimal("1e17")) && player.a.points.gte(new Decimal("1e17")))
    },
})


addLayer("sh", makeObsidianBranchLayer({
    id: "sh",
    name: "Shards",
    symbol: "S",
    color: "#b39ddb",
    position: 2,
    row: 1,
    resource: "shards",
    baseResource: "Prestige points",
    baseAmount() { return player.p.points },
    unlockAt: "1e4",
    requires: "1e6",
    pointUpgrade: "Fractured Crown",
    parentUpgrade: "Royal Crest",
    parentGainDescription: "Double Prestige point gain.",
}))

addLayer("co", makeObsidianBranchLayer({
    id: "co",
    name: "Coal",
    symbol: "C",
    color: "#70645c",
    position: 3,
    row: 2,
    resource: "coal",
    baseResource: "Tuff points",
    baseAmount() { return player.t.points },
    unlockAt: "1e9",
    requires: "1e12",
    pointUpgrade: "Coal Spark",
    parentUpgrade: "Tuff Furnace",
    parentGainDescription: "Double Tuff point gain.",
    gainBoostUpgradeIds: [14, 15, 16, 17, 18],
    extraUpgrades: {
        14: {
            title: "Carbon Furnace",
            description: "Double Coal gain.",
            cost: new Decimal(250),
            effect() {
                return new Decimal(2)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Coal gain"
            },
        },
        15: {
            title: "Tuff Veins",
            description: "Tuff points boost Coal gain.",
            cost: new Decimal(500),
            effect() {
                return player.t.points.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Coal gain"
            },
        },
        16: {
            title: "Compressed Seams",
            description: "Coal points boost Coal gain.",
            cost: new Decimal(1000),
            effect() {
                return player.co.points.add(1).pow(0.05)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Coal gain"
            },
        },
        17: {
            title: "Coke Furnace",
            description: "Increase Coal gain by 50%.",
            cost: new Decimal(2500),
            effect() {
                return new Decimal(1.5)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Coal gain"
            },
        },
        18: {
            title: "Black Diamond",
            description: "Tuff resets boost Coal gain.",
            cost: new Decimal(5000),
            effect() {
                return new Decimal(player.tuffResets + 1).pow(0.2)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Coal gain"
            },
        },
        19: {
            title: "Fire Kiln",
            description: "Multiply Fire point gain by 1.5x.",
            cost: new Decimal(10000),
            effect() {
                return new Decimal(1.5)
            },
            effectDisplay: fixedUpgradeDisplay("1.5x Fire point gain"),
        },
        20: {
            title: "Magma Furnace",
            description: "Multiply Magma gain by 1.5x.",
            cost: new Decimal(25000),
            effect() {
                return new Decimal(1.5)
            },
            effectDisplay: fixedUpgradeDisplay("1.5x Magma gain"),
        },
        21: {
            title: "Basalt Veins",
            description: "Multiply Basalt gain by 1.5x.",
            cost: new Decimal(50000),
            effect() {
                return new Decimal(1.5)
            },
            effectDisplay: fixedUpgradeDisplay("1.5x Basalt gain"),
        },
    },
}))

addLayer("pr", makeObsidianBranchLayer({
    id: "pr",
    name: "Prism",
    symbol: "Pr",
    color: "#b39ddb",
    position: 4,
    row: 2,
    resource: "prisms",
    baseResource: "Aura points",
    baseAmount() { return player.a.points },
    unlockAt: "1e9",
    requires: "1e12",
    pointUpgrade: "Spectral Lens",
    parentUpgrade: "Radiant Lens",
    parentGainDescription: "Double Aura point gain.",
    gainBoostUpgradeIds: [14, 15, 16, 17, 18],
    extraUpgrades: {
        14: {
            title: "Prismatic Refraction",
            description: "Double Prism gain.",
            cost: new Decimal(250),
            effect() {
                return new Decimal(2)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Prism gain"
            },
        },
        15: {
            title: "Radiant Facets",
            description: "Aura points boost Prism gain.",
            cost: new Decimal(500),
            effect() {
                return player.a.points.add(1).pow(0.02)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Prism gain"
            },
        },
        16: {
            title: "Royal Spectrum",
            description: "Prestige points boost Prism gain.",
            cost: new Decimal(1000),
            effect() {
                return player.p.points.add(1).pow(0.03)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Prism gain"
            },
        },
        17: {
            title: "Brilliant Facets",
            description: "Increase Prism gain by 50%.",
            cost: new Decimal(2500),
            effect() {
                return new Decimal(1.5)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Prism gain"
            },
        },
        18: {
            title: "Prism Echo",
            description: "Prism points strongly boost Prism gain.",
            cost: new Decimal(5000),
            effect() {
                return player.pr.points.add(1).pow(0.08)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Prism gain"
            },
        },
    },
}))

addLayer("tg", makeObsidianBranchLayer({
    id: "tg",
    name: "Glass",
    symbol: "G",
    color: "#4dd0e1",
    position: -2,
    row: 3,
    resource: "glass",
    baseResource: "Water",
    baseAmount() { return player.w.points },
    unlockAt: "1e6",
    requires: "1e6",
    pointUpgrade: "Glass Focus",
    parentUpgrade: "Undertow",
    parentGainDescription: "Double Water gain.",
    extraUpgrades: {
        14: {
            title: "Glasswater Relay",
            description: "When enabled in the Automations tab, automatically buy affordable Water upgrades.",
            cost: new Decimal(250),
            effectDisplay: fixedUpgradeDisplay("Water upgrade auto-buy unlocked"),
        },
    },
}))

addLayer("ks", makeObsidianBranchLayer({
    id: "ks",
    name: "Kilnstone",
    symbol: "K",
    color: "#a96d4d",
    position: 2,
    row: 3,
    resource: "kilnstone",
    baseResource: "lifetime Bricks",
    baseAmount() { return player.b.total },
    unlockAt: "1e3",
    requires: "1e6",
    pointUpgrade: "Stonework",
    parentUpgrade: "Master Mason",
    parentGainDescription: "Double Bricks gain.",
    extraUpgrades: {
        14: {
            title: "Kilnstone Mechanism",
            description: "When enabled in the Automations tab, automatically buy one level of every affordable Brick building each tick.",
            cost: new Decimal(250),
            effectDisplay: fixedUpgradeDisplay("Brick building auto-buy unlocked"),
        },
    },
}))

addLayer("ci", makeObsidianBranchLayer({
    id: "ci",
    name: "Cinder",
    symbol: "C",
    color: "#ff7043",
    position: -1,
    row: 3,
    resource: "cinders",
    baseResource: "Fire points",
    baseAmount() { return player.f.points },
    unlockAt: "1e6",
    requires: "1e9",
    pointUpgrade: "Cinder Pulse",
    parentUpgrade: "Bellows",
    parentGainDescription: "Double Fire point gain.",
    branches: [["ba", "#80645c", 4]],
    childGainUpgrade: "ba",
    extraUpgrades: {
        14: {
            title: "Ember Autoclicker",
            description: "Unlock an Automations-tab toggle to automatically click Gather Fire whenever it is ready.",
            cost: new Decimal(250),
            effectDisplay: fixedUpgradeDisplay("Automatic Fire clicking unlocked"),
        },
        15: {
            title: "Cinder Workshop",
            description: "When enabled in the Automations tab, automatically buy affordable Fire buyables.",
            cost: new Decimal(500),
            effectDisplay: fixedUpgradeDisplay("Fire buyable auto-buy unlocked"),
        },
        16: {
            title: "Fire Upgrade Relay",
            description: "When enabled in the Automations tab, automatically buy affordable Fire upgrades.",
            cost: new Decimal(1000),
            effectDisplay: fixedUpgradeDisplay("Fire upgrade auto-buy unlocked"),
        },
        17: {
            title: "Ember Anchors",
            description: "Cinder resets no longer reset any lower layers.",
            cost: new Decimal(5000),
            effectDisplay: fixedUpgradeDisplay("Preserves all lower layers on Cinder resets"),
        },
    },
    resetProtectionUpgrade: 17,
}))

addLayer("sp", makeObsidianBranchLayer({
    id: "sp",
    name: "Spark",
    symbol: "S",
    color: "#4fc3f7",
    position: 1,
    row: 3,
    resource: "sparks",
    baseResource: "Energy",
    baseAmount() { return player.en.points },
    unlockAt: "1e6",
    requires: "1e9",
    pointUpgrade: "Ion Shard",
    parentUpgrade: "Power Cell",
    parentGainDescription: "Increase Energy generation to 2.1x.",
    parentGainDisplay: "2.1x Energy generation",
    branches: [["qu", "#b8c2d8", 4]],
    childGainUpgrade: "qu",
    extraUpgrades: {
        14: {
            title: "Energy Circuit Relay",
            description: "When enabled in the Automations tab, automatically buy affordable Energy upgrades.",
            cost: new Decimal(250),
            effectDisplay: fixedUpgradeDisplay("Energy upgrade auto-buy unlocked"),
        },
    },
}))

addLayer("ge", {
    name: "Geode",
    symbol: "G",
    position: 0,
    branches: [["ob", "#413852", 4]],
    startData() {
        return {
            unlocked: false,
            points: new Decimal(0),
        }
    },
    color: "#a97852",
    requires: new Decimal("1e6"),
    resource: "geodes",
    baseResource: "Magma",
    baseAmount() { return player.e.points },
    type: "normal",
    exponent: 0.45,
    row: 4,
    tooltip() { return "Reach 1,000 Magma to unlock Geode." },
    tooltipLocked() {
        return "Requires 1,000 Magma. You have " + format(player.e.points) + "."
    },
    update() {
        if (!player.ge.unlocked && player.e.points.gte(1000)) {
            player.ge.unlocked = true
            needCanvasUpdate = true
        }
    },
    layerShown() {
        return player.ge.unlocked || player.e.points.gte(1000)
    },
    gainMult() {
        let mult = new Decimal(1)
        if (hasMilestone("ge", 0)) mult = mult.times(2)
        if (hasUpgrade("ge", 13)) mult = mult.times(player.ge.points.add(1).pow(0.03))
        return mult.times(getObsidianBranchGainMult())
    },
    autoUpgrade() {
        return player.ge.unlocked && hasUpgrade("ob", 17) && player.automationToggles.geodeUpgrades
    },
    milestones: {
        0: {
            requirementDescription: "Reach 1 Geode",
            done() { return player.ge.points.gte(1) },
            effectDescription: "Double Geode gain.",
        },
    },
    upgrades: {
        11: {
            title: "Crystal Focus",
            description: "Multiply point gain by 1.5x.",
            cost: new Decimal(5),
            effectDisplay: fixedUpgradeDisplay("1.5x point gain"),
        },
        12: {
            title: "Molten Vein",
            description: "Double Magma gain.",
            cost: new Decimal(10),
            effectDisplay: fixedUpgradeDisplay("2x Magma gain"),
        },
        13: {
            title: "Geode Resonance",
            description: "Geodes slightly boost Geode gain.",
            cost: new Decimal(100),
            effect() {
                return player.ge.points.add(1).pow(0.03)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x Geode gain"
            },
        },
        15: {
            title: "Magma Relay",
            description: "When enabled in the Automations tab, automatically buy affordable Magma upgrades.",
            cost: new Decimal(10000),
            effectDisplay: fixedUpgradeDisplay("Magma upgrade auto-buy unlocked"),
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
})

addLayer("ba", makeObsidianBranchLayer({
    id: "ba",
    name: "Basalt",
    symbol: "B",
    color: "#80645c",
    position: -1,
    row: 4,
    resource: "basalt",
    baseResource: "Cinders",
    baseAmount() { return player.ci.points },
    unlockAt: "1e3",
    requires: "1e6",
    pointUpgrade: "Basalt Focus",
    parentUpgrade: "Basalt Kiln",
    parentGainDescription: "Double Cinder gain.",
    externalGainBoostUpgrade: { layer: "co", id: 21 },
}))

addLayer("qu", makeObsidianBranchLayer({
    id: "qu",
    name: "Quartz",
    symbol: "Q",
    color: "#b8c2d8",
    position: 1,
    row: 4,
    resource: "quartz",
    baseResource: "Sparks",
    baseAmount() { return player.sp.points },
    unlockAt: "1e3",
    requires: "1e6",
    pointUpgrade: "Clear Resonance",
    parentUpgrade: "Quartz Coil",
    parentGainDescription: "Double Spark gain.",
}))

addLayer("ob", {
    name: "Obsidian",
    symbol: "O",
    position: 0,
    startData() {
        return {
            unlocked: false,
            points: new Decimal(0),
        }
    },
    color: "#413852",
    requires: new Decimal("1e6"),
    resource: "obsidian",
    baseResource: "Geodes",
    baseAmount() { return player.ge.points },
    type: "normal",
    exponent: 0.4,
    row: 5,
    resetProtectionUpgrade: 18,
    tooltip() { return "Reach 1,000 Geodes to unlock Obsidian." },
    tooltipLocked() {
        return "Requires 1,000 Geodes. You have " + format(player.ge.points) + "."
    },
    update() {
        if (!player.ob.unlocked && player.ge.points.gte(1000)) {
            player.ob.unlocked = true
            needCanvasUpdate = true
        }
    },
    layerShown() {
        return player.ob.unlocked || player.ge.points.gte(1000)
    },
    gainMult() {
        return hasMilestone("ob", 0) ? new Decimal(2) : new Decimal(1)
    },
    milestones: {
        0: {
            requirementDescription: "Reach 1 Obsidian",
            done() { return player.ob.points.gte(1) },
            effectDescription: "Double Obsidian gain.",
        },
    },
    upgrades: {
        11: {
            title: "Dark Glass",
            description: "Double gain for all Obsidian branch layers.",
            cost: new Decimal(5),
            effectDisplay: fixedUpgradeDisplay("2x Obsidian branch gain"),
        },
        12: {
            title: "Black Sun",
            description: "Double point gain.",
            cost: new Decimal(20),
            effectDisplay: fixedUpgradeDisplay("2x point gain"),
        },
        13: {
            title: "Obsidian Core",
            description: "Obsidian points boost all Obsidian branch layer gains.",
            cost: new Decimal(100),
            effect() {
                return player.ob.points.add(1).pow(0.03)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        14: {
            title: "Abyssal Prism",
            description: "Obsidian points boost point gain.",
            cost: new Decimal(250),
            effect() {
                return player.ob.points.add(1).pow(0.03)
            },
            effectDisplay() {
                return format(upgradeEffect(this.layer, this.id)) + "x"
            },
        },
        15: {
            title: "Umbral Mantle",
            description: "Increase all Obsidian branch layer gain by 50%.",
            cost: new Decimal(1000),
            effectDisplay: fixedUpgradeDisplay("1.5x Obsidian branch gain"),
        },
        16: {
            title: "Obsidian Automation Matrix",
            description: "When enabled in the Automations tab, automatically buy affordable upgrades on all unlocked Obsidian branch layers.",
            cost: new Decimal(5000),
            effectDisplay: fixedUpgradeDisplay("Obsidian branch upgrade auto-buy unlocked"),
        },
        17: {
            title: "Geode Upgrade Relay",
            description: "When enabled in the Automations tab, automatically buy affordable Geode upgrades.",
            cost: new Decimal(10000),
            effectDisplay: fixedUpgradeDisplay("Geode upgrade auto-buy unlocked"),
        },
        18: {
            title: "Eternal Bedrock",
            description: "Obsidian resets no longer reset any lower layers.",
            cost: new Decimal(25000),
            effectDisplay: fixedUpgradeDisplay("Preserves all lower layers on Obsidian resets"),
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
            tooltip: "Unlock Fire by reaching 1.00e17 Tuff points.",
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
        27: {
            name: "Fresh Current",
            done() { return player.w.points.gte(1) },
            tooltip: "Gain your first Water point.",
        },
        28: {
            name: "Solid Foundations",
            done() { return player.b.total.gte(1) },
            tooltip: "Gain your first Brick.",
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