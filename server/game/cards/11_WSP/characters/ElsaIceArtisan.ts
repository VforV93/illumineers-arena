import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ElsaIceArtisan extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '123_WSP',
            internalName: 'elsa_ice artisan',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ENDLESS WINTER] When you play this character, you may exert chosen character with 3 <STRENGTH> or less.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 3,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            }
        });

        registrar.addTriggeredAbility({
            title: '[ENDLESS WINTER] Whenever you play a location, you may exert chosen character with 3 <STRENGTH> or less.',
            when: {
                onLocationEntersPlay: (event, context) => {
                    return event.card.owner === context.source.owner;
                }
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 3,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            }
        });

        registrar.addConstantAbility({
            title: '[DISTANT CALL] While this character is at a location, she gets +3 <LORE>.',
            condition: (context) => context.source.isInAnyLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 3,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}


