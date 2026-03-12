import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Boost 2 (Once during your turn, you may pay 2 to put the top card of your deck facedown under this character.)
// TOP THAT! Whenever this character quests, if there's a card under him, chosen opposing character can't challenge and must quest if able during their next turn.
// NOTE: "can't challenge" is implemented via AbilityRestriction.Attack.

export default class GastonFrightfulBully extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '2_WHI',
            internalName: 'gaston_frightful bully',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[TOP THAT!] Whenever this character quests, if there\'s a card under him, chosen opposing character can\'t challenge and must quest if able during their next turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.hasCardUnder(),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                        title: 'Chosen opposing character can\'t challenge and must quest during their next turn.',
                        when: {
                            onBeginRound: (_event, effectContext) =>
                                effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner
                        },
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: [
                                AbilityHelper.ongoingEffects.cardCannot({
                                    cannot: AbilityRestriction.Attack
                                }),
                                AbilityHelper.ongoingEffects.mustQuest()
                            ]
                        })
                    })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
