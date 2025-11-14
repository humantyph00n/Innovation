"use strict";
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stack = void 0;
var enums_1 = require("../types/enums");
// Represents a stack of cards of a single color in a player's tableau
var Stack = /** @class */ (function () {
    function Stack(color) {
        this.color = color;
        this.cards = [];
        this.splayDirection = enums_1.SplayDirection.NONE;
    }
    // Get all cards in the stack (bottom to top)
    Stack.prototype.getCards = function () {
        return __spreadArray([], this.cards, true);
    };
    /**
     * Get the top card of the stack
     */
    Stack.prototype.getTopCard = function () {
        return this.cards.length > 0 ? this.cards[this.cards.length - 1] : null;
    };
    /**
     * Get the bottom card of the stack
     */
    Stack.prototype.getBottomCard = function () {
        return this.cards.length > 0 ? this.cards[0] : null;
    };
    /**
     * Get the current splay direction
     */
    Stack.prototype.getSplayDirection = function () {
        // If there are 1 or fewer cards, the stack is not splayed
        if (this.cards.length <= 1) {
            return enums_1.SplayDirection.NONE;
        }
        return this.splayDirection;
    };
    /**
     * Set the splay direction
     */
    Stack.prototype.setSplayDirection = function (direction) {
        this.splayDirection = direction;
    };
    /**
     * Add a card to the top of the stack (meld)
     */
    Stack.prototype.meld = function (card) {
        if (card.cColor !== this.color) {
            throw new Error("Cannot meld ".concat(card.cColor, " card to ").concat(this.color, " stack"));
        }
        this.cards.push(card);
    };
    /**
     * Add a card to the bottom of the stack (tuck)
     */
    Stack.prototype.tuck = function (card) {
        if (card.cColor !== this.color) {
            throw new Error("Cannot tuck ".concat(card.cColor, " card to ").concat(this.color, " stack"));
        }
        this.cards.unshift(card);
    };
    /**
     * Remove and return the top card
     */
    Stack.prototype.removeTopCard = function () {
        var card = this.cards.pop() || null;
        // Reset splay if only 1 or 0 cards remain
        if (this.cards.length <= 1) {
            this.splayDirection = enums_1.SplayDirection.NONE;
        }
        return card;
    };
    /**
     * Remove and return the bottom card
     */
    Stack.prototype.removeBottomCard = function () {
        var card = this.cards.shift() || null;
        // Reset splay if only 1 or 0 cards remain
        if (this.cards.length <= 1) {
            this.splayDirection = enums_1.SplayDirection.NONE;
        }
        return card;
    };
    // Remove a specific card from the stack
    Stack.prototype.removeCard = function (card) {
        var index = this.cards.findIndex(function (c) { return c.cID === card.cID; });
        if (index === -1)
            return;
        this.cards.splice(index, 1);
        // Reset splay if only 1 or 0 cards remain
        if (this.cards.length <= 1) {
            this.splayDirection = enums_1.SplayDirection.NONE;
        }
    };
    /**
     * Get the number of cards in the stack
     */
    Stack.prototype.size = function () {
        return this.cards.length;
    };
    /**
     * Check if the stack is empty
     */
    Stack.prototype.isEmpty = function () {
        return this.cards.length === 0;
    };
    /**
     * Get the highest age among cards in the stack
     */
    Stack.prototype.getHighestAge = function () {
        if (this.cards.length === 0)
            return 0;
        return Math.max.apply(Math, this.cards.map(function (c) { return c.cAge; }));
    };
    /**
     * Count visible icons of a specific type based on splay direction
     */
    // public countVisibleIcons(iconType: IconType): number {
    //   if (this.cards.length === 0) return 0;
    //   let count = 0;
    //   const topCard = this.getTopCard();
    //   // Top card icons are always fully visible
    //   if (topCard) {
    //     count += topCard.countIconType(iconType);
    //   }
    //   // If not splayed or only one card, return just the top card count
    //   if (this.cards.length === 1 || this.getSplayDirection() === SplayDirection.NONE) {
    //     return count;
    //   }
    //   // Count icons from covered cards based on splay direction
    //   // Process all cards except the top one
    //   for (let i = 0; i < this.cards.length - 1; i++) {
    //     const card = this.cards[i];
    //     switch (this.splayDirection) {
    //       case SplayDirection.LEFT:
    //         // Reveals bottom right icon only
    //         if (card.cSlots.bottomRight === iconType) count++;
    //         break;
    //       case SplayDirection.RIGHT:
    //         // Reveals top left and bottom left icons
    //         if (card.cSlots.topLeft === iconType) count++;
    //         if (card.cSlots.bottomLeft === iconType) count++;
    //         break;
    //       case SplayDirection.UP:
    //         // Reveals all bottom row icons
    //         if (card.cSlots.bottomLeft === iconType) count++;
    //         if (card.cSlots.bottomCenter === iconType) count++;
    //         if (card.cSlots.bottomRight === iconType) count++;
    //         break;
    //     }
    //   }
    //   return count;
    // }
    /**
     * Get all visible icons based on splay direction
     */
    // public getVisibleIcons(): Record<IconType, number> {
    //   const iconCounts: Record<IconType, number> = {
    //     [IconType.CASTLE]: 0,
    //     [IconType.CROWN]: 0,
    //     [IconType.LEAF]: 0,
    //     [IconType.LIGHTBULB]: 0,
    //     [IconType.FACTORY]: 0,
    //     [IconType.CLOCK]: 0,
    //     [IconType.UNSEEN]: 0
    //   };
    //   for (const iconType of Object.values(IconType)) {
    //     iconCounts[iconType] = this.countVisibleIcons(iconType);
    //   }
    //   return iconCounts;
    // }
    /**
     * Convert the stack to a JSON-serializable object
     */
    Stack.prototype.toJSON = function () {
        return {
            color: this.color,
            cards: this.cards.map(function (c) { return c.cID; }),
            splay: this.getSplayDirection()
        };
    };
    /**
     * Create a Stack from JSON data
     */
    Stack.fromJSON = function (json, cardMap) {
        var stack = new Stack(json.color);
        // Reconstruct cards array
        for (var _i = 0, _a = json.cards; _i < _a.length; _i++) {
            var cardId = _a[_i];
            var card = cardMap.get(cardId);
            if (card) {
                stack.cards.push(card);
            }
        }
        // Set splay direction
        stack.splayDirection = json.splay || enums_1.SplayDirection.NONE;
        return stack;
    };
    return Stack;
}());
exports.Stack = Stack;
