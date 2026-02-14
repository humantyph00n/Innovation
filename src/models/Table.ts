// import { CardSet } from "../Types/enums";

// Player seat information
interface TableSeat {
    playerId: number | null;      // null if seat is empty
    playerName: string | null;    
    joinedAt: Date | null;        // Timestamp when player joined
}

// Main Table class
export class Table {
    accessor tTableID: string;
    accessor tName: string;
    private tControllingPlayerID: number;
    private tSeats: TableSeat[];
    // private tExpansions: CardSet[];
    // private tTeams: boolean;
    // private tParley: boolean;

    constructor(
        tableID: string,
        tableName: string,
        creatorID: number
    ) {
        this.tTableID = tableID;
        this.tName = tableName;
        this.tControllingPlayerID = creatorID;
        // this.tExpansions = [];
        // this.tTeams = false;
        // this.tParley = false;
        
        // Initialize seats array
        this.tSeats = Array(this.getMaxSeats()).fill(null).map(() => ({
            playerId: null,
            playerName: null,
            joinedAt: null
        }));
    }

    public getTableID(): string {
        return this.tTableID; // return ID
    }

    public getTableName(): string {
        return this.tName;
    }

    public getControllerID(): number {
        return this.tControllingPlayerID; // return ID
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

    // Check if the table is full
    public isTableFull(): boolean {
        return this.tSeats.every(seat => seat.playerId !== null);
    }

    // Join the table
    public joinTable(playerId: number, playerName: string)  {
        // Check if player already seated
        if ( this.tSeats.some(seat => seat.playerId === playerId) ) {
            return { success: false, message: 'You are already seated at this table' };
        }
        
        // Find first empty seat
        const emptySeatIndex = this.tSeats.findIndex(seat => seat.playerId === null);
        if (emptySeatIndex === -1) {
            return { success: false, message: 'No seats available at this table' };
        }
        
        // Seat the player
        this.tSeats[emptySeatIndex] = {
            playerId,
            playerName,
            joinedAt: new Date()
        };

        // Player has been seated
        return { success: true, message: 'You have been seated at the table' };
    }

    // Leave the table
    public leaveTable(playerId: number) {
        const seatIndex = this.tSeats.findIndex(seat => seat.playerId === playerId);
        if (seatIndex === -1) {
            return { success: false, message: 'You aren\'t seated at this table' };
        }
        
        // Clear the seat
        this.tSeats[seatIndex] = {
            playerId: null,
            playerName: null,
            joinedAt: null
        };
        
        // Handle controller leaving
        if (playerId === this.tControllingPlayerID) {
            this.passControl();
        }
        
        // Player has left the table
        return { success: true, message: 'You have left the table' };
    }

    // Handle controller leaving
    private passControl(): void {
        const occupiedSeats = this.tSeats.filter(seat => seat.playerId !== null);
        
        if (occupiedSeats.length > 0) {
            // Transfer control to player who's been there longest
            this.tControllingPlayerID = occupiedSeats.reduce((oldest, current) => {
                if (!oldest.joinedAt) return current;
                if (!current.joinedAt) return oldest;
                return current.joinedAt < oldest.joinedAt ? current : oldest;
            }).playerId!;
        }
    }
}