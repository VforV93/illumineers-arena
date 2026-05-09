import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutUnderThisPhaseWatcher } from '../../../stateWatchers/CardsPutUnderThisPhaseWatcher';

export default class WillieTheGiantGhostOfChristmasPresent extends CharacterCard {
    private cardsPutUnderThisPhaseWatcher: CardsPutUnderThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '126_WSP',
            internalName: 'willie the giant_ghost of christmas present',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutUnderThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPutUnderThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[THE FOOD OF GENEROSITY]',
            text: 'This character can\'t quest or challenge unless you put a card under him this turn.'
        });

        registrar.addConstantAbility({
            title: '[THE FOOD OF GENEROSITY] This character can\'t quest or challenge unless you put a card under him this turn.',
            hideFromPanel: true,
            condition: (context) => !this.cardsPutUnderThisPhaseWatcher.someCardPutUnder((entry) => entry.hostCard === context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
        });

        registrar.addConstantAbility({
            title: '[THE FOOD OF GENEROSITY] This character can\'t quest or challenge unless you put a card under him this turn.',
            hideFromPanel: true,
            condition: (context) => !this.cardsPutUnderThisPhaseWatcher.someCardPutUnder((entry) => entry.hostCard === context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
        });
    }
}