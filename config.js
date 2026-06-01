export const CONFIG = {
    gridSize: 120,
    cellSize: 2,
    cropTypes: {
        wheat:      { name: 'Wheat',      icon: '🌾', seedCost: 10,  sellVal: 22,  growthSec: 8,  xp: 12,  levelReq: 1, color: 0xded87a },
        corn:       { name: 'Corn',       icon: '🌽', seedCost: 25,  sellVal: 55,  growthSec: 15, xp: 25,  levelReq: 1, color: 0xffeb3b },
        apple_tree: { name: 'Apple Tree', icon: '🍎', seedCost: 80,  sellVal: 45,  growthSec: 22, xp: 40,  levelReq: 2, color: 0xff3b30 },
        tomato:     { name: 'Tomato',     icon: '🍅', seedCost: 40,  sellVal: 95,  growthSec: 25, xp: 45,  levelReq: 2, color: 0xf44336 },
        carrot:     { name: 'Carrot',     icon: '🥕', seedCost: 60,  sellVal: 150, growthSec: 40, xp: 70,  levelReq: 3, color: 0xff9800 },
        strawberry: { name: 'Strawberry', icon: '🍓', seedCost: 100, sellVal: 270, growthSec: 60, xp: 120, levelReq: 4, color: 0xe91e63 }
    },
    buildingTypes: {
        small_house: { name: 'Small House',  icon: '🏠', cost: 200, woodCost: 20, levelReq: 1, type: 'small_house' },
        coop:        { name: 'Chicken Coop',  icon: '🐔', cost: 150, woodCost: 10, levelReq: 1, type: 'coop' },
        silo:        { name: 'Grain Silo',    icon: '🚀', cost: 300, woodCost: 30, levelReq: 2, type: 'silo' },
        fence:       { name: 'Wooden Fence',  icon: '🚧', cost: 15,  woodCost: 2,  levelReq: 1, type: 'fence' },
        lamp:        { name: 'Garden Lamp',   icon: '💡', cost: 50,  woodCost: 5,  levelReq: 2, type: 'lamp' }
    }
};