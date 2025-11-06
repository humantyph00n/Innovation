import { GameConfig } from "./GameConfig";

// Player seat information
interface TableSeat {
    playerId: number | null;      // null if seat is empty
    playerName: string | null;    
    joinedAt: Date | null;        // Timestamp when player joined
}

// Main Table class
class GameTable {
    private tableId: string;
    private createdAt: Date;
    private controllingPlayerId: number;
    private seats: TableSeat[];
    private maxSeats: number;
    private gameConfig: GameConfig;

    constructor(
        tableId: string,
        creatorId: number,
        creatorName: string,
        maxSeats: number,
        gameConfig: GameConfig
    ) {
        this.tableId = tableId;
        this.createdAt = new Date();
        this.controllingPlayerId = creatorId;
        this.maxSeats = maxSeats;
        this.gameConfig = gameConfig;
        
        // Initialize seats array
        this.seats = Array(maxSeats).fill(null).map(() => ({
            playerId: null,
            playerName: null,
            joinedAt: null
        }));
        
        // Creator automatically takes first seat
        this.seats[0] = {
            playerId: creatorId,
            playerName: creatorName,
            joinedAt: new Date()
        };
    }

    // Check is player is already seated
    public isTableFull(): boolean {
        return this.seats.every(seat => seat.playerId !== null);
    }

    // Join the table
    public joinTable(playerId: number, playerName: string): boolean {
        // Check if player already seated
        if ( this.seats.some(seat => seat.playerId === playerId) ) {
            return false;
        }
        
        // Find first empty seat
        const emptySeatIndex = this.seats.findIndex(seat => seat.playerId === null);
        if (emptySeatIndex === -1) {
            return false; // No empty seats
        }
        
        // Seat the player
        this.seats[emptySeatIndex] = {
            playerId,
            playerName,
            joinedAt: new Date()
        };

        // Player has been seated
        return true;
    }

    // Leave the table
    public leaveTable(playerId: number): boolean {
        const seatIndex = this.seats.findIndex(seat => seat.playerId === playerId);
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
    }

    // Handle controller leaving
    private passControl(): void {
        const occupiedSeats = this.seats.filter(seat => seat.playerId !== null);
        
        if (occupiedSeats.length !== 0) {
            // Transfer control to player who's been there longest
            const longestSeatedPlayer = occupiedSeats.reduce((oldest, current) => {
                if (!oldest.joinedAt) return current;
                if (!current.joinedAt) return oldest;
                return current.joinedAt < oldest.joinedAt ? current : oldest;
            });

            this.controllingPlayerId = longestSeatedPlayer.playerId;
        }
    }
}