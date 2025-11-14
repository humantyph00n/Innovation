"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Main Table class
var GameTable = /** @class */ (function () {
    function GameTable(tableId, creatorId, creatorName, maxSeats, gameConfig) {
        this.tableId = tableId;
        this.createdAt = new Date();
        this.controllingPlayerId = creatorId;
        this.maxSeats = maxSeats;
        this.gameConfig = gameConfig;
        // Initialize seats array
        this.seats = Array(maxSeats).fill(null).map(function () { return ({
            playerId: null,
            playerName: null,
            joinedAt: null
        }); });
        // Creator automatically takes first seat
        this.seats[0] = {
            playerId: creatorId,
            playerName: creatorName,
            joinedAt: new Date()
        };
    }
    // Check is player is already seated
    GameTable.prototype.isTableFull = function () {
        return this.seats.every(function (seat) { return seat.playerId !== null; });
    };
    // Join the table
    GameTable.prototype.joinTable = function (playerId, playerName) {
        // Check if player already seated
        if (this.seats.some(function (seat) { return seat.playerId === playerId; })) {
            return false;
        }
        // Find first empty seat
        var emptySeatIndex = this.seats.findIndex(function (seat) { return seat.playerId === null; });
        if (emptySeatIndex === -1) {
            return false; // No empty seats
        }
        // Seat the player
        this.seats[emptySeatIndex] = {
            playerId: playerId,
            playerName: playerName,
            joinedAt: new Date()
        };
        // Player has been seated
        return true;
    };
    // Leave the table
    GameTable.prototype.leaveTable = function (playerId) {
        var seatIndex = this.seats.findIndex(function (seat) { return seat.playerId === playerId; });
        if (seatIndex === -1) {
            return false; // Player not at table
        }
        // Clear the seat
        this.seats[seatIndex] = {
            playerId: null,
            playerName: null,
            joinedAt: null
        };
        // Handle controller leaving
        if (playerId === this.controllingPlayerId) {
            this.passControl();
        }
        // Player has left the table
        return true;
    };
    // Handle controller leaving
    GameTable.prototype.passControl = function () {
        var occupiedSeats = this.seats.filter(function (seat) { return seat.playerId !== null; });
        if (occupiedSeats.length !== 0) {
            // Transfer control to player who's been there longest
            var longestSeatedPlayer = occupiedSeats.reduce(function (oldest, current) {
                if (!oldest.joinedAt)
                    return current;
                if (!current.joinedAt)
                    return oldest;
                return current.joinedAt < oldest.joinedAt ? current : oldest;
            });
            this.controllingPlayerId = longestSeatedPlayer.playerId;
        }
    };
    return GameTable;
}());
