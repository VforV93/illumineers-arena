import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { KeywordName, RelativePlayer, Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class KingsSensorCore extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '200_AZS',
            internalName: 'king\'s sensor core',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[SYMBOL OF ROYALTY] Your Prince and King characters gain Resist +1.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                (card.hasSomeSubtype(Subtype.Prince) || card.hasSomeSubtype(Subtype.King)),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });

        registrar.addActionAbility({
            title: '[ROYAL SEARCH] <EXERT>, 2 <INK_COST> — Reveal the top card of your deck. If it\'s a Prince or King character card, you may put that card into your hand. Otherwise, put it on the top of your deck.',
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
                            topCard?.isCharacter() &&
                            (topCard?.hasSomeSubtype(Subtype.Prince) || topCard?.hasSomeSubtype(Subtype.King)),
                        onTrue: AbilityHelper.immediateEffects.optional({
                            title: 'Put that card into your hand?',
                            playerChoosingOptional: RelativePlayer.Self,
                            innerSystem: AbilityHelper.immediateEffects.moveSpecificCard({ target: topCard }),
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                    }),
                ];
            }),
        });
    }
}
