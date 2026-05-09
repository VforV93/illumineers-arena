import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STEP DOWN OR FIGHT When you play this character and whenever he banishes another character in a challenge during your turn, you may choose one: • Draw 2 cards, then choose and discard 2 cards. • Deal 2 damage to chosen character.
// flavor_text: He's ready to restore the Pride Lands to their former glory.

export default class SimbaFightingPrince extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_INK',
            internalName: 'simba_fighting prince',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[STEP DOWN OR FIGHT]',
            text: 'When you play this character and whenever he banishes another character in a challenge during your turn, you may choose one:<ul><li>Draw 2 cards, then choose and discard 2 cards.</li><li>Deal 2 damage to chosen character.</li></ul>'
        });

        registrar.addWhenPlayedAbility({
            title: '[STEP DOWN OR FIGHT] When you play this character, you may choose one:<ul><li>Draw 2 cards, then choose and discard 2 cards.</li><li>Deal 2 damage to chosen character.</li></ul>',
            hideFromPanel: true,
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Draw 2 cards, then choose and discard 2 cards']: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.draw({ amount: 2 }),
                        AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                            target: context.player,
                            amount: 2,
                        })),
                    ]),
                    ['Deal 2 damage to chosen character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Choose a character to deal 2 damage to.',
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
                    }),
                }),
            }),
        });

        registrar.addTriggeredAbility({
            title: '[STEP DOWN OR FIGHT] Whenever this character banishes another character in a challenge during your turn, you may choose one:<ul><li>Draw 2 cards, then choose and discard 2 cards.</li><li>Deal 2 damage to chosen character.</li></ul>',
            hideFromPanel: true,
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.controller === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    event.defeatSource.attack.targets[0]?.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Draw 2 cards, then choose and discard 2 cards']: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.draw({ amount: 2 }),
                        AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                            target: context.player,
                            amount: 2,
                        })),
                    ]),
                    ['Deal 2 damage to chosen character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Choose a character to deal 2 damage to.',
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
                    }),
                }),
            }),
        });
    }
}
