import AbilityHelper from '../../../AbilityHelper';
import type { TriggeredAbilityContext } from '../../../core/ability/TriggeredAbilityContext';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { IThenAbilityPropsWithSystems } from '../../../Interfaces';

// rules_text: TRUST BUILDS TRUST Whenever this character quests, reveal the top card of your deck. If it's a Dragon character card, put it into your hand and repeat this effect. Otherwise, put it on either the top or the bottom of your deck.

export default class SisuUnitingDragon extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '54_AZS',
            internalName: 'sisu_uniting dragon',
        };
    }

    /** One resolution step; if a Dragon is revealed, `then` schedules another step. */
    private static trustBuildsTrustStep<TSource extends SisuUnitingDragon>(): IThenAbilityPropsWithSystems<TriggeredAbilityContext<TSource>> {
        let shouldRepeat = false;

        return {
            title: 'Repeat this effect.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();

                if (!topCard) {
                    shouldRepeat = false;
                    return [AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })];
                }

                shouldRepeat = topCard.isCharacter() && topCard.hasSomeSubtype(Subtype.Dragon);

                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: topCard,
                        useDisplayPrompt: false,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Reveal the top card of your deck',
                    }),
                    AbilityHelper.immediateEffects.conditional({
                        condition: () => shouldRepeat,
                        onTrue: AbilityHelper.immediateEffects.moveSpecificCard({ target: topCard }),
                        onFalse: AbilityHelper.immediateEffects.lookAtAndChooseOption(() => ({
                            target: topCard,
                            perCardButtons: [
                                { text: 'Put on top', arg: 'top', immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }) },
                                { text: 'Put on bottom', arg: 'bottom', immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck() },
                            ],
                        })),
                    }),
                ];
            }),
            then: () => ({
                thenCondition: () => shouldRepeat,
                ...SisuUnitingDragon.trustBuildsTrustStep<TSource>(),
            }),
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[TRUST BUILDS TRUST] TRUST BUILDS TRUST Whenever this character quests, reveal the top card of your deck. If it\'s a Dragon character card, put it into your hand and repeat this effect. Otherwise, put it on either the top or the bottom of your deck.',
            ...SisuUnitingDragon.trustBuildsTrustStep<this>(),
        });
    }
}
