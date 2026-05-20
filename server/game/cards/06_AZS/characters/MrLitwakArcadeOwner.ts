import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MrLitwakArcadeOwner extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '24_AZS',
            internalName: 'mr. litwak_arcade owner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THE GANG\'S ALL HERE] Once during your turn, whenever you play another character, you may ready this character. He can\'t quest or challenge for the rest of this turn.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isCharacter() &&
                    event.card !== context.source &&
                    event.player === context.source.owner &&
                    context.source.owner === context.game.actionPhaseActivePlayer,
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.simultaneous((context) => [
                AbilityHelper.immediateEffects.ready({ target: context.source }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                }),
            ]),
        });
    }
}
