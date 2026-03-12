import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DamageModificationType } from '../../../core/Constants';
import { DamageSourceType } from '../../../IDamageOrDefeatSource';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutUnderThisPhaseWatcher } from '../../../stateWatchers/CardsPutUnderThisPhaseWatcher';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FLOWING BLADE During your turn, if you've put a card under one of your characters or locations this turn, this character takes no damage from challenges.

export default class MulanStandingHerGround extends CharacterCard {
    private cardsPutUnderWatcher: CardsPutUnderThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '126_WHI',
            internalName: 'mulan_standing her ground',
        };
    }

    protected override setupStateWatchers (registrar: StateWatcherRegistrar): void {
        this.cardsPutUnderWatcher = AbilityHelper.stateWatchers.cardsPutUnderThisPhase(registrar, this);
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDamageModificationAbility({
            title: '[FLOWING BLADE] During your turn, if you\'ve put a card under one of your characters or locations this turn, this character takes no damage from challenges.',
            modificationType: DamageModificationType.PreventAll,
            damageOfType: DamageSourceType.Attack,
            shouldCardHaveDamageModification: (card, context) =>
                !!context &&
                card === context.source &&
                context.game.actionPhaseActivePlayer === context.source.owner &&
                this.cardsPutUnderWatcher.someCardPutUnder(
                    (entry) => entry.hostCard.owner === context.source.owner
                ),
        });
    }
}
