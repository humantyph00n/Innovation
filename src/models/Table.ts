// import { CardSet } from "../Types/enums";

// Player seat information
interface TableSeat {
    playerId: number | null;      // null if seat is empty
    playerName: string | null;    
    joinedAt: Date | null;        // Timestamp when player joined
}

// Main Table class
export class Table {
    accessor tTableID: number;
    accessor tName: string;
    private tControllingPlayerId: number;
    private tSeats: TableSeat[];
    // private tExpansions: CardSet[];
    // private tTeams: boolean;
    // private tParley: boolean;

    constructor(
        tableID: number,
        tableName: string,
        creatorID: number
    ) {
        this.tTableID = tableID;
        this.tControllingPlayerId = creatorID;
        this.tName = tableName;
        // this.tExpansions = [];
        // this.tTeams = false;
        // this.tParley = false;
        
        // Initialize seats array
        this.tSeats = Array(this.getMaxSeats()).fill(null).map(() => ({
            playerId: null,
            playerName: null,
            joinedAt: null
        }));
        
        // Creator automatically takes first seat
        this.tSeats[0] = {
            playerId: creatorID,
            playerName: "creatorName",
            joinedAt: new Date()
        };
    }

    public getTableID(): number {
        return this.tTableID; // return ID
    }

    public getTableName(): string {
        return this.tName;
    }

    public getControllerID(): number {
        return this.tControllingPlayerId; // return ID
    }

    public getMaxSeats(): number {
        return 5;// + this.tExpansions.length; // Default max seats
    }

    public getPlayerCount(): number {
        return this.tSeats.filter(seat => seat.playerId !== null).length;
    }

    public getPlayerIDs(): number[] {
        return this.tSeats
            .filter(seat => seat.playerId !== null)
            .map(seat => seat.playerId!) as number[];
    }

    // Check is player is already seated
    public isTableFull(): boolean {
        return this.tSeats.every(seat => seat.playerId !== null);
    }

    // Join the table
    public joinTable(playerId: number, playerName: string): boolean {
        // Check if player already seated
        if ( this.tSeats.some(seat => seat.playerId === playerId) ) {
            return false;
        }
        
        // Find first empty seat
        const emptySeatIndex = this.tSeats.findIndex(seat => seat.playerId === null);
        if (emptySeatIndex === -1) {
            return false; // No empty seats
        }
        
        // Seat the player
        this.tSeats[emptySeatIndex] = {
            playerId,
            playerName,
            joinedAt: new Date()
        };

        // Player has been seated
        return true;
    }

    // Leave the table
    public leaveTable(playerId: number): boolean {
        const seatIndex = this.tSeats.findIndex(seat => seat.playerId === playerId);
        if (seatIndex === -1) {
            return false; // Player not at table
        }
        
        // Clear the seat
        this.tSeats[seatIndex] = {
            playerId: null,
            playerName: null,
            joinedAt: null
        };
        
        // Handle controller leaving
        if (playerId === this.tControllingPlayerId) {
            this.passControl();
        }
        
        // Player has left the table
        return true;
    }

    // Handle controller leaving
    private passControl(): void {
        const occupiedSeats = this.tSeats.filter(seat => seat.playerId !== null);
        
        if (occupiedSeats.length > 0) {
            // Transfer control to player who's been there longest
            this.tControllingPlayerId = occupiedSeats.reduce((oldest, current) => {
                if (!oldest.joinedAt) return current;
                if (!current.joinedAt) return oldest;
                return current.joinedAt < oldest.joinedAt ? current : oldest;
            }).playerId!;
        }
    }
}