import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PeteSteamboatRival extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '116_SSK',
            internalName: 'pete_steamboat rival',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SCRAM!] When you play this character, if you have another character named Pete in play, you may banish chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters().some((c) => c.title === 'Pete' && c !== context.source),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    canChooseNoCards: true,
                    immediateEffect: AbilityHelper.immediateEffects.defeat(),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
