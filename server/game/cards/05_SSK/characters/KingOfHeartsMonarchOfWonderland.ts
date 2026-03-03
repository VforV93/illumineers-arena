// rules_text: PLEASING THE QUEEN <EXERT> — Chosen exerted character can't ready at the start of their next turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KingOfHeartsMonarchOfWonderland extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '57_SSK',
            internalName: 'king of hearts_monarch of wonderland',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[PLEASING THE QUEEN] <EXERT> — Chosen exerted character can\'t ready at the start of their next turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup,
                    }),
                }),
            },
        });
    }
}
