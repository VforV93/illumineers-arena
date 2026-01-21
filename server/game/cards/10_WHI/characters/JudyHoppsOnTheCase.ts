import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JudyHoppsOnTheCase extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '137_WHI',
            internalName: 'judy hopps_on the case'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HIDDEN CLUES] When you play this character, if you have another Detective character in play, you may put chosen item into its player\'s inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters().some((card) => card !== context.source && card.hasSomeSubtype(Subtype.Detective)),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Item,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: WildcardZoneName.AnyPlay,
                    immediateEffect: AbilityHelper.immediateEffects.inkCard()
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
