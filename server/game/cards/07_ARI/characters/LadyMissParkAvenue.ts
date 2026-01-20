import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LadyMissParkAvenue extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '28_ARI',
            internalName: 'lady_miss park avenue',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SOMETHING WONDERFUL] When you play this character, you may return up to 2 character cards with cost 2 or less each from your discard to your hand.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 2,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    // const selectedCards = context.targets['target'] || [];
                    return [
                        // For now the reveal is in the chat instead of the prompt, make the prompt timed
                        // AbilityHelper.immediateEffects.reveal(
                        //     {
                        //         target: selectedCards,
                        //         useDisplayPrompt: true,
                        //         promptedPlayer: RelativePlayer.Opponent,
                        //         activePromptTitle: 'Your opponent is taking the following cards from the discard to their hand:'
                        //     }
                        // ),
                        AbilityHelper.immediateEffects.returnToHand({
                            target: context.targets['target']
                        })
                    ];
                })
            }
        });
    }
}