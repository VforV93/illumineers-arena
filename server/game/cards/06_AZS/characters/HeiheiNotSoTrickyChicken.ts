import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HeiheiNotSoTrickyChicken extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '146_AZS',
            internalName: 'heihei_not-so-tricky chicken',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[EAT ANYTHING] When you play this character, exert chosen opposing item. It can\'t ready at the start of its next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.exert(),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.DoesNotReadyDuringRegroup,
                        }),
                    }),
                ]),
            },
        });

        registrar.addConstantAbility({
            title: '[OUT TO LUNCH] During your turn, this character gains Evasive.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
