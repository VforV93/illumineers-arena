import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType, RelativePlayer, Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class QueensSensorCore extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '31_SSK',
            internalName: 'queen\'s sensor core',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[SYMBOL OF NOBILITY] At the start of your turn, if you have a Princess or Queen character in play, gain 1 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.getPlayCharacters().some((card) =>
                        card.hasSomeSubtype([Subtype.Princess, Subtype.Queen])
                    ),
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: 1,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });

        registrar.addActionAbility({
            title:
                '[ROYAL SEARCH] <EXERT>, 2 <INK_COST> — Reveal the top card of your deck. If it\'s a Princess or Queen character card, you may put it into your hand. Otherwise, put it on the top of your deck.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: topCard,
                        useDisplayPrompt: false,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Reveal the top card of your deck',
                    }),
                    AbilityHelper.immediateEffects.conditional({
                        condition: () =>
                            topCard.isCharacter() &&
                            topCard.hasSomeSubtype([Subtype.Princess, Subtype.Queen]),
                        onTrue: AbilityHelper.immediateEffects.optional({
                            title: 'Put the revealed card into your hand?',
                            playerChoosingOptional: RelativePlayer.Self,
                            innerSystem: AbilityHelper.immediateEffects.moveSpecificCard({
                                target: topCard,
                            }),
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction(),
                    }),
                ];
            }),
        });
    }
}
