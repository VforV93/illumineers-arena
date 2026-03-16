// rules_text: RE-PETE – Reveal the top card of your deck. If it's a character card named Pete, you may play it for free.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PeteWrestlingChamp extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '187_SSK',
            internalName: 'pete_wrestling champ',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[RE-PETE] <EXERT> — Reveal the top card of your deck. If it\'s a character card named Pete, you may play it for free.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: topCard,
                        useDisplayPrompt: false,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Reveal the top card of your deck'
                    }),
                    AbilityHelper.immediateEffects.conditional({
                        condition: () => topCard.isCharacter() && topCard.title.toLowerCase() === 'pete',
                        onTrue: AbilityHelper.immediateEffects.optional({
                            title: 'Play the revealed Pete character for free?',
                            playerChoosingOptional: RelativePlayer.Self,
                            innerSystem: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                playAsType: CardType.Character,
                                target: topCard,
                                adjustCost: { costAdjustType: CostAdjustType.Free }
                            })
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction()
                    })
                ];
            })
        });
    }
}
