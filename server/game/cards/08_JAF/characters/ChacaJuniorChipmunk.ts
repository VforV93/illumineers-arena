import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: IN CAHOOTS When you play this character, if you have a character named Tipo in play, chosen opposing character gains Reckless during their next turn.
export default class ChacaJuniorChipmunk extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '88_JAF',
            internalName: 'chaca_junior chipmunk',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IN CAHOOTS] When you play this character, if you have a character named Tipo in play, chosen opposing character gains Reckless during their next turn.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasCardInPlayWithTitle('Tipo', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect(() => ({
                        title: 'Chosen opposing character gains Reckless during their next turn.',
                        when: {
                            onBeginRound: (_event, effectContext) =>
                                effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner,
                        },
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless }),
                        }),
                    })),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

