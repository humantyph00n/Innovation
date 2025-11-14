"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Card = void 0;
var enums_1 = require("../types/enums");
/**
 * Represents a card in the Innovation game
 *
 * The cSlots Map contains the card's slot positions as keys:
 * - topLeft, topCenter, topRight, bottomLeft, bottomCenter, bottomRight
 *
 * Values can be:
 * - Icon names in square brackets: "[castle]", "[crown]", etc.
 * - Integer values as strings: "1", "2", etc.
 * - Echo effect descriptions as strings (dogmas)
 * - null/undefined for empty slots
 */
var Card = /** @class */ (function () {
    function Card(data) {
        this.cID = data.id;
        this.cSet = data.set;
        this.cAge = data.age;
        this.cName = data.name;
        this.cColor = data.color;
        this.cSlots = data.slots;
        this.cDogma = data.dogma;
        this.cTrigger = data.trigger;
    }
    // Create a Card instance from JSON data
    Card.fromJSON = function (json, cardSet) {
        // Convert slots object to Map if needed
        var slotsMap;
        if (json.slots instanceof Map) {
            slotsMap = json.slots;
        }
        else if (json.slots && typeof json.slots === 'object') {
            slotsMap = new Map(Object.entries(json.slots));
        }
        else {
            slotsMap = new Map();
        }
        return new Card({
            id: json.id,
            set: cardSet,
            name: json.name,
            age: json.age,
            color: json.color,
            slots: slotsMap,
            dogma: json.dogma
        });
    };
    // Get the value of a specific slot
    Card.prototype.getSlot = function (position) {
        return this.cSlots.get(position);
    };
    // Get all non-empty slots on this card
    Card.prototype.getAllSlots = function () {
        var nonEmptySlots = new Map();
        this.cSlots.forEach(function (value, key) {
            if (value !== null && value !== undefined && value !== '') {
                nonEmptySlots.set(key, value);
            }
        });
        return nonEmptySlots;
    };
    // Extract icon names from slot values (icons are in square brackets like "[castle]")
    Card.prototype.extractIconFromSlot = function (slotValue) {
        // Match exactly: '[' + one or more lowercase letters + ']'
        var match = slotValue === null || slotValue === void 0 ? void 0 : slotValue.match(/^\[([a-z]+)\]$/);
        return match ? match[1] : null;
    };
    // Check if a slot value is a number
    Card.prototype.isNumberSlot = function (slotValue) {
        return /^\d+$/.test(slotValue || '');
    };
    // Get all icon types present on this card
    Card.prototype.getIconTypes = function () {
        var _this = this;
        var types = [];
        this.cSlots.forEach(function (value) {
            var iconName = _this.extractIconFromSlot(value);
            if (iconName) {
                // Convert string icon name to IconType enum if it exists
                var iconType = enums_1.IconType[iconName.toUpperCase()];
                if (iconType !== undefined) {
                    types.push(iconType);
                }
            }
        });
        return types;
    };
    // Get all numbers present on this card
    Card.prototype.getNumbers = function () {
        var _this = this;
        var numbers = [];
        this.cSlots.forEach(function (value) {
            if (_this.isNumberSlot(value)) {
                numbers.push(parseInt(value, 10));
            }
        });
        return numbers;
    };
    // Get all dogma effect descriptions from slots
    Card.prototype.getDogmaEffectDescriptions = function () {
        var _this = this;
        var descriptions = [];
        this.cSlots.forEach(function (value) {
            // If it's not an icon and not a number, it's likely a dogma effect description
            if (value && !_this.extractIconFromSlot(value) && !_this.isNumberSlot(value)) {
                descriptions.push(value);
            }
        });
        return descriptions;
    };
    // Count total icons on this card
    Card.prototype.getTotalIconCount = function () {
        return this.getIconTypes().length;
    };
    // Count icons of a specific type on this card
    Card.prototype.countIconType = function (type) {
        return this.getIconTypes().filter(function (icon) { return icon === type; }).length;
    };
    // Check if this card has a specific icon type
    Card.prototype.hasIconType = function (type) {
        return this.getIconTypes().includes(type);
    };
    // Check if this is an expansion card
    Card.prototype.isExpansionCard = function () {
        return this.cSet !== enums_1.CardSet.BASE;
    };
    // Get a display string for the card
    Card.prototype.toString = function () {
        return "".concat(this.cName, " (Age ").concat(this.cAge, ", ").concat(this.cColor, ")");
    };
    // Get card age
    Card.prototype.getAge = function () {
        return this.cAge;
    };
    // Get card expansion
    Card.prototype.getExpansion = function () {
        return this.cSet;
    };
    return Card;
}());
exports.Card = Card;
