import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class TheTwinsLostBoys extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '186_WHI',
            internalName: 'the twins_lost boys',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TWO FOR ONE] When you play this character, if you have a location in play, you may deal 2 damage to chosen character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.getPlayLocations().length > 0,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            })
        });
    }
}
