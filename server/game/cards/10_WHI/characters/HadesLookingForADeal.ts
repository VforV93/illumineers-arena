import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HadesLookingForADeal extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '56_WHI',
            internalName: 'hades_looking for a deal',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WHAT D\'YA SAY?] When you play this character, you may choose an opposing character. If you do, draw 2 cards unless that character\'s player puts that card on the bottom of their deck.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Draw 2 cards unless that character\'s player puts that card on the bottom of their deck',
                thenCondition: () => ifYouDoContext.target.length > 0,
                immediateEffect: AbilityHelper.immediateEffects.sequential((_context) => {
                    const selectedCharacter = ifYouDoContext.target;
                    return [
                        AbilityHelper.immediateEffects.optional({
                            title: `Put ${selectedCharacter.titleAndSubtitle} on the bottom of your deck to prevent opponent from drawing 2 cards?`,
                            playerChoosingOptional: RelativePlayer.Opponent,
                            innerSystem: AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: selectedCharacter })
                        }),
                        AbilityHelper.immediateEffects.conditional({
                            condition: () => selectedCharacter.zoneName === ZoneName.Character,
                            onTrue: AbilityHelper.immediateEffects.draw({ amount: 2 }),
                            onFalse: AbilityHelper.immediateEffects.noAction()
                        })
                    ];
                })
            })
        });
    }
}