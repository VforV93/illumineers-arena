import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TheQueenConceitedRuler extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '1_FAB',
            internalName: 'the queen_conceited ruler',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ROYAL SUMMONS] At the start of your turn, you may choose and discard a Princess or Queen character card to return a character card from your discard to your hand.',
            optional: true,
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player,
                amount: 1,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype([Subtype.Princess, Subtype.Queen]),
            })),
            ifYouDo: {
                title: 'Return a character card from your discard to your hand.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Self,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                },
            },
        });
    }
}
