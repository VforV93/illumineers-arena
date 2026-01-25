import { StateWatcher } from '../core/stateWatcher/StateWatcher';
import { StateWatcherName } from '../core/Constants';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import type { Player } from '../core/Player';
import type { Card } from '../core/card/Card';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import type { ICharacterCard } from '../core/card/propertyMixins/CharacterProperties';
import type { IDefeatSource } from '../IDamageOrDefeatSource';

// TODO: add a "defeatedBy: Player" field here.
export interface DefeatedCharacterEntry {
    character: ICharacterCard;
    inPlayId: number;
    controlledBy: Player;
    defeatedBy?: Player;
    defeatSource?: IDefeatSource;
    defeatSourceType?: IDefeatSource['type'];
    isDefeatedByAttacker?: boolean;
}

interface InCharacterUnit {
    character: ICharacterCard;
    inPlayId: number;
    defeatSourceType: IDefeatSource['type'];
}

export type ICharactersDefeatedThisPhase = DefeatedCharacterEntry[];

export class CharactersDefeatedThisPhaseWatcher extends StateWatcher<DefeatedCharacterEntry[]> {
    public constructor(
        registrar: StateWatcherRegistrar,
        card: Card
    ) {
        super(StateWatcherName.CharactersBanishedThisPhase, registrar, card);
    }

    /**
     * Returns an array of {@link DefeatedCharacterEntry} objects representing every unit defeated
     * this phase so far, as well as the controlling and defeating player.
     */
    public override getCurrentValue(): ICharactersDefeatedThisPhase {
        return super.getCurrentValue();
    }

    /** Get the list of the specified player's units that were defeated */
    public getDefeatedUnitsControlledByPlayer(controller: Player): ICharacterCard[] {
        return this.getCurrentValue()
            .filter((entry) => entry.controlledBy === controller)
            .map((entry) => entry.character);
    }

    /** Get the list of the units that were defeated this phase */
    public someUnitDefeatedThisPhase(filter: (entry: DefeatedCharacterEntry) => boolean): boolean {
        return this.getCurrentValue().filter(filter).length > 0;
    }

    /** Get the list of the specified player's units that were defeated */
    public getDefeatedUnitsControlledByPlayerNew(controller: Player): InCharacterUnit[] {
        return this.getCurrentValue()
            .filter((entry) => entry.controlledBy === controller)
            .map((entry) => ({ character: entry.character, inPlayId: entry.inPlayId, defeatSourceType: entry.defeatSourceType }));
    }

    /** Check if a specific copy of a unit was defeated this phase */
    public wasDefeatedThisPhase(card: ICharacterCard, inPlayId?: number): boolean {
        const inPlayIdToCheck = inPlayId ?? (card.isInPlay() ? card.inPlayId : card.mostRecentInPlayId);

        return this.getCurrentValue().some(
            (entry) => entry.character === card && entry.inPlayId === inPlayIdToCheck
        );
    }

    /** Check if there is some units controlled by player that was defeated this phase */
    public someDefeatedUnitControlledByPlayer(controller: Player): boolean {
        return this.getCurrentValue().filter((entry) => entry.controlledBy === controller).length > 0;
    }

    /** Check if the given player defeated an enemy unit */
    public playerDefeatedEnemyUnit(player: Player): boolean {
        return this.getCurrentValue().filter((entry) => entry.controlledBy !== player && entry.defeatedBy === player).length > 0;
    }

    protected override setupWatcher() {
        this.addUpdater({
            when: {
                onCardBanished: (event) => EnumHelpers.isCharacter(event.lastKnownInformation.type)
            },
            update: (currentState: ICharactersDefeatedThisPhase, event: any) => [
                ...currentState,
                {
                    character: event.card,
                    inPlayId: event.card.mostRecentInPlayId,
                    controlledBy: event.lastKnownInformation.controller,
                    defeatedBy: event.defeatSource?.player,
                    defeatSource: event.defeatSource,
                    defeatSourceType: event.defeatSource?.type,
                    isDefeatedByAttacker: event.isDefeatedByAttacker ?? false
                }
            ]
        });
    }

    protected override getResetValue(): ICharactersDefeatedThisPhase {
        return [];
    }
}
